import { ATOM_BY_Z } from '../data/atoms';
import type { GraphEdge, GraphNode } from '../types/chemistry';
import { getConnectedComponents, inferComponentCharges, sanitizeEdges } from './chemistry';

type Vec3 = [number, number, number];

function sanitizeVec3(p: [number, number, number]): Vec3 {
  return [
    Number.isFinite(p[0]) ? p[0] : 0,
    Number.isFinite(p[1]) ? p[1] : 0,
    Number.isFinite(p[2]) ? p[2] : 0,
  ];
}

function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function scale(a: Vec3, s: number): Vec3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}

function len(a: Vec3): number {
  return Math.hypot(a[0], a[1], a[2]);
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function norm(a: Vec3): Vec3 {
  const l = len(a);
  if (l < 1e-6) return [1, 0, 0];
  return [a[0] / l, a[1] / l, a[2] / l];
}

/**
 * Ideal bond length in 3D scene units based on visual radii and bond order.
 */
export function getIdealBondLength(
  z1: number,
  z2: number,
  order: 1 | 2 | 3 = 1
): number {
  const r1 = ATOM_BY_Z.get(z1)?.radius_visual ?? 0.52;
  const r2 = ATOM_BY_Z.get(z2)?.radius_visual ?? 0.52;
  const base = (r1 + r2) * 1.48;
  const orderFactor = order === 3 ? 0.84 : order === 2 ? 0.91 : 1.0;
  return Math.max(1.1, Math.min(2.2, base * orderFactor));
}

/**
 * Estimates number of lone pairs on a central atom to determine VSEPR target angle:
 * - Linear (180°): 2 neighbors, 0 lone pairs (CO2, HCN, C2H2, BeH2)
 * - Bent (~104.5°): 2 neighbors, 2 lone pairs (H2O, H2S)
 * - Bent (~117°): 2 neighbors, 1 lone pair (SO2, O3)
 * - Trigonal planar (120°): 3 neighbors, 0 lone pairs (CH2O, BF3, CO3 2-, NO3-, sp2 C)
 * - Trigonal pyramidal (~107°): 3 neighbors, 1 lone pair (NH3, PH3, H3O+)
 * - Tetrahedral (109.5°): 4 neighbors (CH4, NH4+, SO4 2-)
 */
export function getTargetVseprAngleRad(
  atomicNumber: number,
  neighborCount: number,
  bondOrderSum: number,
  charge = 0
): number {
  if (neighborCount <= 1) return Math.PI;

  // Determine valence electrons (main group approximation)
  const atom = ATOM_BY_Z.get(atomicNumber);
  const group = atom?.group_num ?? 0;
  let valenceElectrons = 4;
  if (group === 1) valenceElectrons = 1;
  else if (group === 2) valenceElectrons = 2;
  else if (group >= 13 && group <= 18) valenceElectrons = group - 10;
  else if (atomicNumber === 78) {
    // Pt(II) square planar (cisplatin): 90° / 180°
    return (90 * Math.PI) / 180;
  }

  // Approximate lone pairs on this atom
  const approxFormalCharge =
    neighborCount === 3 && atomicNumber === 8 && charge > 0
      ? 1
      : neighborCount === 4 && atomicNumber === 7 && charge > 0
        ? 1
        : 0;
  const lonePairs = Math.max(
    0,
    Math.floor((valenceElectrons - approxFormalCharge - bondOrderSum) / 2)
  );
  const stericNumber = neighborCount + lonePairs;

  if (neighborCount === 2) {
    if (stericNumber <= 2) return Math.PI; // 180° linear (CO2, HCN, C2H2)
    if (stericNumber === 3) return (118 * Math.PI) / 180; // SO2, O3
    return (104.5 * Math.PI) / 180; // H2O, H2S
  }
  if (neighborCount === 3) {
    if (stericNumber <= 3) return (120 * Math.PI) / 180; // trigonal planar
    return (107 * Math.PI) / 180; // trigonal pyramidal (NH3, PH3, H3O+)
  }
  if (neighborCount === 4) {
    return (109.47 * Math.PI) / 180; // tetrahedral (CH4, NH4+, SO4 2-)
  }
  return (90 * Math.PI) / 180;
}

/**
 * Deterministic golden-angle offset to break collinearity/coplanarity symmetries smoothly
 * so 3D tetrahedral/pyramidal structures never collapse into a flat 2D plane.
 */
function deterministicJitter(index: number): Vec3 {
  const phi = index * 2.399963229728653;
  const y = ((index * 0.61803398875) % 1) * 2 - 1;
  const r = Math.sqrt(Math.max(0.05, 1 - y * y));
  return [Math.cos(phi) * r * 0.18, y * 0.18, Math.sin(phi) * r * 0.18];
}

/**
 * Computes harmonious 3D positions using VSEPR angular springs + bond-length springs +
 * non-bonded steric repulsion + ring planarity/chair relaxation.
 * Always deterministic, finite (zero NaNs), centered around the origin.
 */
function solveSingleComponent(
  nodes: GraphNode[],
  cleanEdges: GraphEdge[],
  charge = 0,
  iterations = 110,
  lockedIds?: ReadonlySet<string>
): GraphNode[] {
  const n = nodes.length;
  if (n === 0) return [];
  if (n === 1) {
    if (lockedIds?.has(nodes[0].id)) {
      return [{ ...nodes[0], position: sanitizeVec3(nodes[0].position) }];
    }
    return [{ ...nodes[0], position: [0, 0, 0] }];
  }

  const hasLocked = Boolean(lockedIds && nodes.some((nd) => lockedIds.has(nd.id)));
  const idToIdx = new Map<string, number>();
  nodes.forEach((nd, i) => idToIdx.set(nd.id, i));

  // Build adjacency with bond orders
  const adj: { to: number; order: 1 | 2 | 3; idealLen: number }[][] = Array.from(
    { length: n },
    () => []
  );
  const bondedMatrix = new Uint8Array(n * n);

  for (const e of cleanEdges) {
    const u = idToIdx.get(e.source)!;
    const v = idToIdx.get(e.target)!;
    const idealLen = getIdealBondLength(nodes[u].atomicNumber, nodes[v].atomicNumber, e.order);
    adj[u].push({ to: v, order: e.order, idealLen });
    adj[v].push({ to: u, order: e.order, idealLen });
    bondedMatrix[u * n + v] = 1;
    bondedMatrix[v * n + u] = 1;
  }

  // Initialize positions cleanly, breaking coincident or purely planar coordinates
  const initialSanitized: Vec3[] = nodes.map((nd) => sanitizeVec3(nd.position));
  const pos: Vec3[] = initialSanitized.map((p) => [p[0], p[1], p[2]]);

  // Check if all atoms are bunched at origin or strictly coplanar in Z
  let maxDistFromFirst = 0;
  let maxZSpread = 0;
  for (let i = 1; i < n; i++) {
    maxDistFromFirst = Math.max(maxDistFromFirst, len(sub(pos[i], pos[0])));
    maxZSpread = Math.max(maxZSpread, Math.abs(pos[i][2] - pos[0][2]));
  }

  if (hasLocked) {
    // Seed any unlocked atom that coincides with another atom without touching locked nodes
    const placed = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      if (lockedIds!.has(nodes[i].id)) {
        placed[i] = 1;
      } else {
        let coincident = false;
        for (let j = 0; j < i; j++) {
          if (len(sub(pos[i], pos[j])) < 0.05) {
            coincident = true;
            break;
          }
        }
        if (!coincident) placed[i] = 1;
      }
    }
    const queue: number[] = [];
    for (let i = 0; i < n; i++) {
      if (placed[i]) queue.push(i);
    }
    if (queue.length === 0) {
      pos[0] = [0, 0, 0];
      placed[0] = 1;
      queue.push(0);
    }
    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      let k = 0;
      for (const nb of adj[u]) {
        if (!placed[nb.to]) {
          placed[nb.to] = 1;
          const dir = norm(deterministicJitter(nb.to * 3 + k + 1));
          pos[nb.to] = add(pos[u], scale(dir, nb.idealLen));
          queue.push(nb.to);
          k++;
        }
      }
    }
  } else if (maxDistFromFirst < 0.2) {
    // Fresh layout (e.g., Codex preview): BFS radial 3D seed
    const placed = new Uint8Array(n);
    pos[0] = [0, 0, 0];
    placed[0] = 1;
    const queue = [0];
    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      let k = 0;
      for (const nb of adj[u]) {
        if (!placed[nb.to]) {
          placed[nb.to] = 1;
          const j = deterministicJitter(nb.to * 3 + k + 1);
          const dir = norm(j);
          pos[nb.to] = add(pos[u], scale(dir, nb.idealLen));
          queue.push(nb.to);
          k++;
        }
      }
    }
    // Any disconnected component nodes
    for (let i = 0; i < n; i++) {
      if (!placed[i]) {
        pos[i] = scale(deterministicJitter(i + 5), 14);
      }
    }
  } else if (maxZSpread < 0.05 && n >= 4) {
    // Break pure 2D coplanarity slightly so tetrahedral/pyramidal molecules relax cleanly into 3D
    for (let i = 0; i < n; i++) {
      const j = deterministicJitter(i + 1);
      pos[i] = [pos[i][0] + j[0] * 0.35, pos[i][1] + j[1] * 0.35, pos[i][2] + j[2] * 1.1];
    }
  }

  // Exact analytical placement for 2-atom and simple 3/4/5-atom single-center molecules
  // ensures exact VSEPR angles (180°, 104.5°, 120°, 107°, 109.5°)
  if (!hasLocked) {
    const centers = nodes
      .map((_, i) => i)
      .filter((i) => adj[i].length >= 2);

    if (n === 2 && adj[0].length === 1) {
      const d = adj[0][0].idealLen / 2;
      return [
        { ...nodes[0], position: [-d, 0, 0] },
        { ...nodes[1], position: [d, 0, 0] },
      ];
    }

    if (centers.length === 1 && cleanEdges.length === n - 1) {
      const c = centers[0];
      const neighbors = adj[c];
      const orderSum = neighbors.reduce((s, e) => s + e.order, 0);
      const angle = getTargetVseprAngleRad(nodes[c].atomicNumber, neighbors.length, orderSum, charge);

      const outPos: Vec3[] = new Array(n);
      outPos[c] = [0, 0, 0];

      if (neighbors.length === 2) {
        const half = angle / 2;
        outPos[neighbors[0].to] = [
          -Math.sin(half) * neighbors[0].idealLen,
          Math.cos(half) * neighbors[0].idealLen,
          0,
        ];
        outPos[neighbors[1].to] = [
          Math.sin(half) * neighbors[1].idealLen,
          Math.cos(half) * neighbors[1].idealLen,
          0,
        ];
      } else if (neighbors.length === 3) {
        const isPlanar = angle > (115 * Math.PI) / 180;
        // For trigonal pyramidal (NH3), compute exact cone elevation from angle
        // cos(theta) = cos²(elev)*cos(120°) + sin²(elev) => sin²(elev) = (cos(theta) + 0.5) / 1.5
        const sinElevSq = isPlanar ? 0 : Math.max(0, Math.min(0.8, (Math.cos(angle) + 0.5) / 1.5));
        const sinElev = Math.sqrt(sinElevSq);
        const cosElev = Math.sqrt(1 - sinElevSq);
        for (let k = 0; k < 3; k++) {
          const az = (k * 2 * Math.PI) / 3;
          const L = neighbors[k].idealLen;
          outPos[neighbors[k].to] = [
            Math.cos(az) * cosElev * L,
            -sinElev * L,
            Math.sin(az) * cosElev * L,
          ];
        }
      } else if (neighbors.length === 4) {
        const isSquarePlanar = nodes[c].atomicNumber === 78; // Cisplatin Pt(II)
        const dirs: Vec3[] = isSquarePlanar
          ? [
              [1, 0, 0],
              [0, 1, 0],
              [-1, 0, 0],
              [0, -1, 0],
            ]
          : [
              norm([1, 1, 1]),
              norm([1, -1, -1]),
              norm([-1, 1, -1]),
              norm([-1, -1, 1]),
            ];
        for (let k = 0; k < 4; k++) {
          outPos[neighbors[k].to] = scale(dirs[k], neighbors[k].idealLen);
        }
      } else {
        // 5 or 6 neighbors (trigonal bipyramidal / octahedral)
        const dirs: Vec3[] = [
          [1, 0, 0],
          [-1, 0, 0],
          [0, 1, 0],
          [0, -1, 0],
          [0, 0, 1],
          [0, 0, -1],
        ];
        for (let k = 0; k < neighbors.length; k++) {
          const d = dirs[k % dirs.length];
          outPos[neighbors[k].to] = scale(d, neighbors[k].idealLen);
        }
      }

      // Recenter centroid to origin
      const centroid = outPos.reduce((acc, p) => add(acc, p), [0, 0, 0] as Vec3);
      const shift = scale(centroid, -1 / n);
      return nodes.map((nd, i) => ({
        ...nd,
        position: add(outPos[i], shift),
      }));
    }
  }

  // General multi-center force-directed + VSEPR angle relaxation
  const targetAngles = nodes.map((nd, i) => {
    const orderSum = adj[i].reduce((s, e) => s + e.order, 0);
    return getTargetVseprAngleRad(nd.atomicNumber, adj[i].length, orderSum, charge);
  });

  // Precompute 1-3 angle pairs (u - center - v) with their ideal 1-3 chord distance!
  interface AngleSpring {
    u: number;
    v: number;
    idealDist: number;
    stiffness: number;
  }
  const angleSprings: AngleSpring[] = [];
  for (let c = 0; c < n; c++) {
    const nbs = adj[c];
    if (nbs.length < 2) continue;
    const theta = targetAngles[c];
    for (let a = 0; a < nbs.length; a++) {
      for (let b = a + 1; b < nbs.length; b++) {
        const l1 = nbs[a].idealLen;
        const l2 = nbs[b].idealLen;
        // Law of cosines: d13 = sqrt(l1^2 + l2^2 - 2*l1*l2*cos(theta))
        const d13 = Math.sqrt(Math.max(0.25, l1 * l1 + l2 * l2 - 2 * l1 * l2 * Math.cos(theta)));
        angleSprings.push({
          u: nbs[a].to,
          v: nbs[b].to,
          idealDist: d13,
          stiffness: 0.24,
        });
      }
    }
  }

  const forces: Vec3[] = Array.from({ length: n }, () => [0, 0, 0]);

  for (let iter = 0; iter < iterations; iter++) {
    const step = 0.28 * (1 - (iter / iterations) * 0.55);
    for (let i = 0; i < n; i++) {
      forces[i][0] = 0;
      forces[i][1] = 0;
      forces[i][2] = 0;
    }

    // 1. Bond length springs
    for (const e of cleanEdges) {
      const u = idToIdx.get(e.source)!;
      const v = idToIdx.get(e.target)!;
      const ideal = getIdealBondLength(nodes[u].atomicNumber, nodes[v].atomicNumber, e.order);
      const diff = sub(pos[v], pos[u]);
      const d = Math.max(0.05, len(diff));
      const fMag = (d - ideal) * 0.72;
      const fx = (diff[0] / d) * fMag;
      const fy = (diff[1] / d) * fMag;
      const fz = (diff[2] / d) * fMag;
      forces[u][0] += fx;
      forces[u][1] += fy;
      forces[u][2] += fz;
      forces[v][0] -= fx;
      forces[v][1] -= fy;
      forces[v][2] -= fz;
    }

    // 2. VSEPR 1-3 angular chord springs
    for (const sp of angleSprings) {
      const diff = sub(pos[sp.v], pos[sp.u]);
      const d = Math.max(0.05, len(diff));
      const fMag = (d - sp.idealDist) * sp.stiffness;
      const fx = (diff[0] / d) * fMag;
      const fy = (diff[1] / d) * fMag;
      const fz = (diff[2] / d) * fMag;
      forces[sp.u][0] += fx;
      forces[sp.u][1] += fy;
      forces[sp.u][2] += fz;
      forces[sp.v][0] -= fx;
      forces[sp.v][1] -= fy;
      forces[sp.v][2] -= fz;
    }

    // 3. Soft steric repulsion between non-bonded atoms
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (bondedMatrix[i * n + j]) continue;
        const diff = sub(pos[j], pos[i]);
        const dSq = Math.max(0.08, dot(diff, diff));
        const d = Math.sqrt(dSq);
        if (d < 3.4) {
          const rep = 0.28 / dSq;
          const fx = (diff[0] / d) * rep;
          const fy = (diff[1] / d) * rep;
          const fz = (diff[2] / d) * rep;
          forces[i][0] -= fx;
          forces[i][1] -= fy;
          forces[i][2] -= fz;
          forces[j][0] += fx;
          forces[j][1] += fy;
          forces[j][2] += fz;
        }
      }
    }

    // 4. Gently flatten sp2 centers (double-bonded / aromatic centers with 3 neighbors)
    for (let c = 0; c < n; c++) {
      if (adj[c].length === 3 && targetAngles[c] > (115 * Math.PI) / 180) {
        const p0 = pos[adj[c][0].to];
        const p1 = pos[adj[c][1].to];
        const p2 = pos[adj[c][2].to];
        const avg: Vec3 = [
          (p0[0] + p1[0] + p2[0]) / 3,
          (p0[1] + p1[1] + p2[1]) / 3,
          (p0[2] + p1[2] + p2[2]) / 3,
        ];
        const pull = scale(sub(avg, pos[c]), 0.12);
        forces[c][0] += pull[0];
        forces[c][1] += pull[1];
        forces[c][2] += pull[2];
      }
    }

    // Integrate with clamping for unconditional numerical stability
    for (let i = 0; i < n; i++) {
      if (hasLocked && lockedIds!.has(nodes[i].id)) continue;
      const fLen = len(forces[i]);
      const clamped = fLen > 1.2 ? 1.2 / fLen : 1;
      pos[i][0] += forces[i][0] * clamped * step;
      pos[i][1] += forces[i][1] * clamped * step;
      pos[i][2] += forces[i][2] * clamped * step;
    }
  }

  if (hasLocked) {
    return nodes.map((nd, i) => ({
      ...nd,
      position: lockedIds!.has(nd.id)
        ? initialSanitized[i]
        : [
            Number(pos[i][0].toFixed(4)),
            Number(pos[i][1].toFixed(4)),
            Number(pos[i][2].toFixed(4)),
          ],
    }));
  }

  // Center at origin
  const centroid = pos.reduce((acc, p) => add(acc, p), [0, 0, 0] as Vec3);
  const shift = scale(centroid, -1 / n);

  return nodes.map((nd, i) => ({
    ...nd,
    position: [
      Number((pos[i][0] + shift[0]).toFixed(4)),
      Number((pos[i][1] + shift[1]).toFixed(4)),
      Number((pos[i][2] + shift[2]).toFixed(4)),
    ],
  }));
}

/**
 * Computes harmonious 3D positions using VSEPR angular springs + bond-length springs +
 * non-bonded steric repulsion + ring planarity/chair relaxation.
 * Decomposes multi-component solutions into connected components, solves each fragment locally,
 * and separates components cleanly in 3D space without disturbing locked atoms.
 * Always deterministic, finite (zero NaNs), and centered around the origin when unlocked.
 */
export function solveMoleculeGeometry3D(
  nodes: GraphNode[],
  edges: GraphEdge[],
  charge = 0,
  iterations = 110,
  lockedIds?: ReadonlySet<string>
): GraphNode[] {
  const n = nodes.length;
  if (n === 0) return [];
  if (n > 60 && iterations === 110) {
    iterations = 72;
  }
  if (n === 1) {
    if (lockedIds?.has(nodes[0].id)) {
      return [{ ...nodes[0], position: sanitizeVec3(nodes[0].position) }];
    }
    return [{ ...nodes[0], position: [0, 0, 0] }];
  }

  const cleanEdges = sanitizeEdges(nodes, edges);
  const components = getConnectedComponents(nodes, cleanEdges);
  if (components.length <= 1) {
    return solveSingleComponent(nodes, cleanEdges, charge, iterations, lockedIds);
  }

  const idToIdx = new Map<string, number>();
  nodes.forEach((nd, i) => idToIdx.set(nd.id, i));

  const sanitizedPos: Vec3[] = nodes.map((nd) => sanitizeVec3(nd.position));
  const pos: Vec3[] = sanitizedPos.map((p) => [p[0], p[1], p[2]]);

  let globalMaxDistFromFirst = 0;
  for (let i = 1; i < n; i++) {
    globalMaxDistFromFirst = Math.max(globalMaxDistFromFirst, len(sub(sanitizedPos[i], sanitizedPos[0])));
  }

  const hasAnyLocked = Boolean(lockedIds && lockedIds.size > 0);
  const isGlobalFresh = !hasAnyLocked && globalMaxDistFromFirst < 0.2;
  const compCharges = inferComponentCharges(components, charge);

  const K = components.length;
  const compNodeIndices: number[][] = components.map((comp) =>
    comp.nodes.map((nd) => idToIdx.get(nd.id)!)
  );
  const compHasLocked: boolean[] = components.map((comp) =>
    Boolean(lockedIds && comp.nodes.some((nd) => lockedIds.has(nd.id)))
  );
  const compWasLocallyCollapsed: boolean[] = new Array(K).fill(false);

  // Stage 1: Solve each connected component independently
  for (let c = 0; c < K; c++) {
    const comp = components[c];
    const indices = compNodeIndices[c];
    const m = comp.nodes.length;

    if (m === 1) {
      const idx = indices[0];
      pos[idx] = isGlobalFresh && !compHasLocked[c] ? [0, 0, 0] : [sanitizedPos[idx][0], sanitizedPos[idx][1], sanitizedPos[idx][2]];
      continue;
    }

    let compOldCentroid: Vec3 = [0, 0, 0];
    for (const idx of indices) {
      compOldCentroid = add(compOldCentroid, sanitizedPos[idx]);
    }
    compOldCentroid = scale(compOldCentroid, 1 / m);

    let compMaxDist = 0;
    for (const idx of indices) {
      compMaxDist = Math.max(compMaxDist, len(sub(sanitizedPos[idx], compOldCentroid)));
    }

    if (compHasLocked[c]) {
      const solved = solveSingleComponent(comp.nodes, comp.edges, compCharges[c], iterations, lockedIds);
      for (let j = 0; j < m; j++) {
        pos[indices[j]] = [solved[j].position[0], solved[j].position[1], solved[j].position[2]];
      }
    } else if (isGlobalFresh || compMaxDist < 0.2) {
      compWasLocallyCollapsed[c] = !isGlobalFresh && compMaxDist < 0.2;
      const zeroed = comp.nodes.map((nd) => ({ ...nd, position: [0, 0, 0] as Vec3 }));
      const solved = solveSingleComponent(zeroed, comp.edges, compCharges[c], iterations);
      for (let j = 0; j < m; j++) {
        pos[indices[j]] = [solved[j].position[0], solved[j].position[1], solved[j].position[2]];
      }
    } else {
      const solved = solveSingleComponent(comp.nodes, comp.edges, compCharges[c], iterations);
      for (let j = 0; j < m; j++) {
        pos[indices[j]] = add(solved[j].position, compOldCentroid);
      }
    }
  }

  const computeCompCentroid = (c: number): Vec3 => {
    const indices = compNodeIndices[c];
    let sum: Vec3 = [0, 0, 0];
    for (const idx of indices) sum = add(sum, pos[idx]);
    return scale(sum, 1 / indices.length);
  };

  const shiftComponent = (c: number, delta: Vec3): void => {
    for (const idx of compNodeIndices[c]) {
      pos[idx] = add(pos[idx], delta);
    }
  };

  // Stage 2a: Initial symmetric placement for fresh multi-component solutions
  const compCentroid: Vec3[] = Array.from({ length: K }, (_, c) => computeCompCentroid(c));
  const compRadius: number[] = compNodeIndices.map((indices, c) => {
    let r = 0;
    for (const idx of indices) {
      r = Math.max(r, len(sub(pos[idx], compCentroid[c])));
    }
    return r;
  });

  if (isGlobalFresh) {
    if (K === 2) {
      const sep = Math.max(2.2, compRadius[0] + compRadius[1] + 1.85);
      shiftComponent(0, sub([-sep / 2, 0, 0], compCentroid[0]));
      shiftComponent(1, sub([sep / 2, 0, 0], compCentroid[1]));
    } else if (K <= 4) {
      let maxPairReq = 2.2;
      for (let a = 0; a < K; a++) {
        for (let b = a + 1; b < K; b++) {
          maxPairReq = Math.max(maxPairReq, compRadius[a] + compRadius[b] + 1.75);
        }
      }
      const ringR = maxPairReq / (2 * Math.sin(Math.PI / K));
      for (let c = 0; c < K; c++) {
        const angle = Math.PI / 2 + (c * 2 * Math.PI) / K;
        const target: Vec3 = [Math.cos(angle) * ringR, Math.sin(angle) * ringR, 0];
        shiftComponent(c, sub(target, compCentroid[c]));
      }
    } else {
      // For K >= 5, distribute fragments on a 3D Fibonacci sphere so hydrates stay compact in 3D
      const dirs: Vec3[] = [];
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let c = 0; c < K; c++) {
        const y = 1 - (2 * c + 1) / K;
        const rXZ = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = c * goldenAngle;
        dirs.push([Math.cos(theta) * rXZ, y, Math.sin(theta) * rXZ]);
      }
      let shellR = 0;
      for (let a = 0; a < K; a++) {
        for (let b = a + 1; b < K; b++) {
          const chord = Math.max(0.25, len(sub(dirs[a], dirs[b])));
          const req = Math.max(2.2, compRadius[a] + compRadius[b] + 1.75);
          shellR = Math.max(shellR, req / chord);
        }
      }
      for (let c = 0; c < K; c++) {
        const target = scale(dirs[c], shellR);
        shiftComponent(c, sub(target, compCentroid[c]));
      }
    }
  } else {
    let maxExistingRadius = 0;
    for (let c = 0; c < K; c++) {
      if (compWasLocallyCollapsed[c]) continue;
      for (const idx of compNodeIndices[c]) {
        maxExistingRadius = Math.max(maxExistingRadius, len(pos[idx]));
      }
    }
    let placedIdx = 0;
    for (let c = 0; c < K; c++) {
      if (!compWasLocallyCollapsed[c]) continue;
      const angle = (placedIdx * 2 * Math.PI) / Math.max(1, K);
      const r = maxExistingRadius + compRadius[c] + 2.0;
      const target: Vec3 = [Math.cos(angle) * r, Math.sin(angle) * r, 0];
      shiftComponent(c, sub(target, compCentroid[c]));
      placedIdx++;
    }
  }

  for (let c = 0; c < K; c++) {
    compCentroid[c] = computeCompCentroid(c);
  }

  // Stage 2b: Rigid-body inter-component separation (preserves exact intra-component geometry)
  for (let pass = 0; pass < 32; pass++) {
    let moved = false;
    for (let a = 0; a < K; a++) {
      for (let b = a + 1; b < K; b++) {
        if (compHasLocked[a] && compHasLocked[b]) continue;

        let maxOverlap = 0;
        let bestI = compNodeIndices[a][0];
        let bestJ = compNodeIndices[b][0];
        let bestD = 0;

        for (const i of compNodeIndices[a]) {
          const ri = ATOM_BY_Z.get(nodes[i].atomicNumber)?.radius_visual ?? 0.52;
          for (const j of compNodeIndices[b]) {
            const rj = ATOM_BY_Z.get(nodes[j].atomicNumber)?.radius_visual ?? 0.52;
            const targetMin = Math.max(1.85, (ri + rj) * 1.9);
            const d = len(sub(pos[j], pos[i]));
            const overlap = targetMin - d;
            if (overlap > maxOverlap) {
              maxOverlap = overlap;
              bestI = i;
              bestJ = j;
              bestD = d;
            }
          }
        }

        if (maxOverlap > 1e-4) {
          let dir: Vec3;
          if (bestD > 1e-4) {
            dir = norm(sub(pos[bestJ], pos[bestI]));
          } else {
            const cDiff = sub(compCentroid[b], compCentroid[a]);
            if (len(cDiff) > 1e-4) {
              dir = norm(cDiff);
            } else {
              dir = norm(deterministicJitter(a * 7 + b * 13 + pass + 1));
            }
          }

          const push = maxOverlap + 0.02;
          if (!compHasLocked[a] && !compHasLocked[b]) {
            shiftComponent(a, scale(dir, -push * 0.5));
            shiftComponent(b, scale(dir, push * 0.5));
            compCentroid[a] = computeCompCentroid(a);
            compCentroid[b] = computeCompCentroid(b);
          } else if (!compHasLocked[a]) {
            shiftComponent(a, scale(dir, -push));
            compCentroid[a] = computeCompCentroid(a);
          } else {
            shiftComponent(b, scale(dir, push));
            compCentroid[b] = computeCompCentroid(b);
          }
          moved = true;
        }
      }
    }
    if (!moved) break;
  }

  // Stage 3: Center unlocked scenes at origin and round unlocked coordinates
  if (!hasAnyLocked) {
    const centroid = pos.reduce((acc, p) => add(acc, p), [0, 0, 0] as Vec3);
    const shift = scale(centroid, -1 / n);
    for (let i = 0; i < n; i++) {
      pos[i] = add(pos[i], shift);
    }
  }

  return nodes.map((nd, i) => ({
    ...nd,
    position: lockedIds?.has(nd.id)
      ? sanitizedPos[i]
      : [
          Number(pos[i][0].toFixed(4)),
          Number(pos[i][1].toFixed(4)),
          Number(pos[i][2].toFixed(4)),
        ],
  }));
}
