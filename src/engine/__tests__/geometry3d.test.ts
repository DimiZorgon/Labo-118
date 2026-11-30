import { describe, expect, it } from 'vitest';
import { ATOMS } from '../../data/atoms';
import { MOLECULES, MOLECULE_BY_ID } from '../../data/molecules';
import { deduceBondOrders, getConnectedComponents, parseRawMoleculeGraph } from '../chemistry';
import { getIdealBondLength, solveMoleculeGeometry3D } from '../geometry3d';
import type { GraphEdge, GraphNode } from '../../types/chemistry';

function angleDeg(
  a: [number, number, number],
  center: [number, number, number],
  b: [number, number, number]
): number {
  const v1 = [a[0] - center[0], a[1] - center[1], a[2] - center[2]];
  const v2 = [b[0] - center[0], b[1] - center[1], b[2] - center[2]];
  const dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
  const m1 = Math.hypot(v1[0], v1[1], v1[2]);
  const m2 = Math.hypot(v2[0], v2[1], v2[2]);
  const cos = Math.max(-1, Math.min(1, dot / (m1 * m2)));
  return (Math.acos(cos) * 180) / Math.PI;
}

function layoutFromSlug(slug: string): GraphNode[] {
  const mol = MOLECULE_BY_ID.get(slug)!;
  const { nodes, edges } = parseRawMoleculeGraph(mol.graph_json, mol.charge);
  const initial: GraphNode[] = nodes.map((n) => ({ ...n, position: [0, 0, 0] }));
  return solveMoleculeGeometry3D(initial, edges, mol.charge);
}

describe('3D VSEPR & Force-Directed Geometry Solver', () => {
  it('places CO2 linearly (~180°)', () => {
    const placed = layoutFromSlug('co2');
    const c = placed.find((n) => n.symbol === 'C')!;
    const [o1, o2] = placed.filter((n) => n.symbol === 'O');
    expect(angleDeg(o1.position, c.position, o2.position)).toBeCloseTo(180, 0);
  });

  it('places H2O bent (~104.5°)', () => {
    const placed = layoutFromSlug('h2o');
    const o = placed.find((n) => n.symbol === 'O')!;
    const [h1, h2] = placed.filter((n) => n.symbol === 'H');
    expect(angleDeg(h1.position, o.position, h2.position)).toBeCloseTo(104.5, 0);
  });

  it('places CH4 tetrahedrally (~109.5°)', () => {
    const placed = layoutFromSlug('ch4');
    const c = placed.find((n) => n.symbol === 'C')!;
    const hs = placed.filter((n) => n.symbol === 'H');
    for (let i = 0; i < hs.length; i++) {
      for (let j = i + 1; j < hs.length; j++) {
        expect(angleDeg(hs[i].position, c.position, hs[j].position)).toBeCloseTo(109.5, 0);
      }
    }
  });

  it('places BF3 trigonal planar (120°)', () => {
    const placed = layoutFromSlug('bf3');
    const b = placed.find((n) => n.symbol === 'B')!;
    const fs = placed.filter((n) => n.symbol === 'F');
    expect(angleDeg(fs[0].position, b.position, fs[1].position)).toBeCloseTo(120, 0);
  });

  it('places NH3 trigonal pyramidal (~107°)', () => {
    const placed = layoutFromSlug('nh3');
    const n = placed.find((x) => x.symbol === 'N')!;
    const hs = placed.filter((x) => x.symbol === 'H');
    expect(angleDeg(hs[0].position, n.position, hs[1].position)).toBeCloseTo(107, 0);
  });

  it('produces finite non-overlapping coordinates for complex cyclic molecules (Benzene, Caffeine, Aspirin)', () => {
    for (const slug of ['benzene', 'caffeine', 'aspirin', 'paracetamol', 'cisplatin']) {
      const placed = layoutFromSlug(slug);
      expect(placed.length).toBeGreaterThan(3);
      for (const n of placed) {
        expect(Number.isFinite(n.position[0])).toBe(true);
        expect(Number.isFinite(n.position[1])).toBe(true);
        expect(Number.isFinite(n.position[2])).toBe(true);
      }
      // Verify no two atoms collapsed onto the same point
      for (let i = 0; i < placed.length; i++) {
        for (let j = i + 1; j < placed.length; j++) {
          const d = Math.hypot(
            placed[i].position[0] - placed[j].position[0],
            placed[i].position[1] - placed[j].position[1],
            placed[i].position[2] - placed[j].position[2]
          );
          expect(d, `Collapsed atoms in ${slug}`).toBeGreaterThan(0.35);
        }
      }
    }
  });

  it('handles empty, single-atom, and NaN inputs gracefully without throwing or producing NaN', () => {
    expect(solveMoleculeGeometry3D([], [], 0)).toEqual([]);
    const single = solveMoleculeGeometry3D(
      [{ id: 'a', atomicNumber: 1, symbol: 'H', position: [Number.NaN, 5, 2] }],
      [],
      0
    );
    expect(single[0].position).toEqual([0, 0, 0]);
  });

  it('produces finite layouts for large cages and biomolecules', () => {
    for (const slug of [
      'vancomycin',
      'cyclosporine-a',
      'vitamin-b12',
      'buckminsterfullerene',
      'fullerene-c70',
    ]) {
      const placed = layoutFromSlug(slug);
      expect(placed.length, `Missing or empty layout for ${slug}`).toBeGreaterThan(0);
      for (const node of placed) {
        expect(Number.isFinite(node.position[0]), `${slug} x coordinate`).toBe(true);
        expect(Number.isFinite(node.position[1]), `${slug} y coordinate`).toBe(true);
        expect(Number.isFinite(node.position[2]), `${slug} z coordinate`).toBe(true);
      }
    }
  });
});

function makeFreshNodes(symbols: string[], prefix = 'g'): GraphNode[] {
  return symbols.map((symbol, i) => {
    const atom = ATOMS.find((a) => a.symbol === symbol)!;
    return {
      id: `${prefix}${i}`,
      atomicNumber: atom.atomic_number,
      symbol,
      position: [0, 0, 0],
    };
  });
}

function makeGraphEdges(pairs: [number, number][], prefix = 'g'): GraphEdge[] {
  return pairs.map(([u, v], i) => ({
    id: `ge${i}`,
    source: `${prefix}${u}`,
    target: `${prefix}${v}`,
    order: 1,
  }));
}

function dist(a: [number, number, number], b: [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function minInterComponentDist(placed: GraphNode[], groups: number[][]): number {
  let minD = Infinity;
  for (let a = 0; a < groups.length; a++) {
    for (let b = a + 1; b < groups.length; b++) {
      for (const i of groups[a]) {
        for (const j of groups[b]) {
          minD = Math.min(minD, dist(placed[i].position, placed[j].position));
        }
      }
    }
  }
  return minD;
}

function maxSceneRadius(placed: GraphNode[]): number {
  return Math.max(1.4, ...placed.map((n) => Math.hypot(...n.position) + 0.6));
}

function sceneCentroid(placed: GraphNode[]): [number, number, number] {
  const sum = placed.reduce(
    (acc, n) => [acc[0] + n.position[0], acc[1] + n.position[1], acc[2] + n.position[2]],
    [0, 0, 0]
  );
  return [sum[0] / placed.length, sum[1] / placed.length, sum[2] / placed.length];
}

describe('Multi-Component Solution 3D Layout', () => {
  it('places Na+ + Cl- centered, separated >= 2.0, and compact', () => {
    const nodes = makeFreshNodes(['Na', 'Cl']);
    const placed = solveMoleculeGeometry3D(nodes, [], 0);
    expect(minInterComponentDist(placed, [[0], [1]])).toBeGreaterThanOrEqual(2.0);
    expect(maxSceneRadius(placed)).toBeLessThanOrEqual(4.0);
    const c = sceneCentroid(placed);
    expect(c[0]).toBeCloseTo(0, 3);
    expect(c[1]).toBeCloseTo(0, 3);
    expect(c[2]).toBeCloseTo(0, 3);
  });

  it('places H3O+ + Cl- with ~107° H3O+ angle, exact O-H lengths, and >= 1.85 separation', () => {
    const nodes = makeFreshNodes(['O', 'H', 'H', 'H', 'Cl']);
    const edges = makeGraphEdges([[0, 1], [0, 2], [0, 3]]);
    const placed = solveMoleculeGeometry3D(nodes, edges, 0);

    const idealOH = getIdealBondLength(8, 1, 1);
    for (const hi of [1, 2, 3]) {
      expect(dist(placed[0].position, placed[hi].position)).toBeCloseTo(idealOH, 2);
    }
    expect(angleDeg(placed[1].position, placed[0].position, placed[2].position)).toBeCloseTo(107, 0);
    expect(minInterComponentDist(placed, [[0, 1, 2, 3], [4]])).toBeGreaterThanOrEqual(1.85);
    expect(maxSceneRadius(placed)).toBeLessThanOrEqual(6.8);
    const c = sceneCentroid(placed);
    expect(c[0]).toBeCloseTo(0, 3);
    expect(c[1]).toBeCloseTo(0, 3);
    expect(c[2]).toBeCloseTo(0, 3);
  });

  it('places NH4+ + NO3- with tetrahedral (~109.5°) and trigonal planar (120°) fragments inside mini-preview bounds', () => {
    const nodes = makeFreshNodes(['N', 'H', 'H', 'H', 'H', 'N', 'O', 'O', 'O']);
    const edges = deduceBondOrders(
      nodes,
      makeGraphEdges([[0, 1], [0, 2], [0, 3], [0, 4], [5, 6], [5, 7], [5, 8]]),
      0
    );
    const placed = solveMoleculeGeometry3D(nodes, edges, 0);

    expect(angleDeg(placed[1].position, placed[0].position, placed[2].position)).toBeCloseTo(109.5, 0);
    expect(angleDeg(placed[6].position, placed[5].position, placed[7].position)).toBeCloseTo(120, 0);
    expect(minInterComponentDist(placed, [[0, 1, 2, 3, 4], [5, 6, 7, 8]])).toBeGreaterThanOrEqual(1.85);
    expect(maxSceneRadius(placed)).toBeLessThanOrEqual(6.8);
  });

  it('places 2 H2O with exact ~104.5° bent angles on both fragments', () => {
    const nodes = makeFreshNodes(['O', 'H', 'H', 'O', 'H', 'H']);
    const edges = makeGraphEdges([[0, 1], [0, 2], [3, 4], [3, 5]]);
    const placed = solveMoleculeGeometry3D(nodes, edges, 0);

    expect(angleDeg(placed[1].position, placed[0].position, placed[2].position)).toBeCloseTo(104.5, 0);
    expect(angleDeg(placed[4].position, placed[3].position, placed[5].position)).toBeCloseTo(104.5, 0);
    expect(minInterComponentDist(placed, [[0, 1, 2], [3, 4, 5]])).toBeGreaterThanOrEqual(1.85);
    const c = sceneCentroid(placed);
    expect(c[0]).toBeCloseTo(0, 3);
    expect(c[1]).toBeCloseTo(0, 3);
    expect(c[2]).toBeCloseTo(0, 3);
  });

  it('places Ca2+ + 2 Cl- with all pairwise distances >= 2.0 and compact radius', () => {
    const nodes = makeFreshNodes(['Ca', 'Cl', 'Cl']);
    const placed = solveMoleculeGeometry3D(nodes, [], 0);
    expect(minInterComponentDist(placed, [[0], [1], [2]])).toBeGreaterThanOrEqual(2.0);
    expect(maxSceneRadius(placed)).toBeLessThanOrEqual(4.0);
    const c = sceneCentroid(placed);
    expect(c[0]).toBeCloseTo(0, 3);
    expect(c[1]).toBeCloseTo(0, 3);
  });

  it('places 2 Na+ + SO4^2- and 3 H2O cleanly within MoleculeMiniPreview camera bounds', () => {
    const na2So4Nodes = makeFreshNodes(['Na', 'Na', 'S', 'O', 'O', 'O', 'O']);
    const na2So4Edges = deduceBondOrders(na2So4Nodes, makeGraphEdges([[2, 3], [2, 4], [2, 5], [2, 6]]), 0);
    const placedSalt = solveMoleculeGeometry3D(na2So4Nodes, na2So4Edges, 0);
    expect(angleDeg(placedSalt[3].position, placedSalt[2].position, placedSalt[4].position)).toBeCloseTo(109.5, 0);
    expect(minInterComponentDist(placedSalt, [[0], [1], [2, 3, 4, 5, 6]])).toBeGreaterThanOrEqual(1.85);
    expect(maxSceneRadius(placedSalt)).toBeLessThanOrEqual(6.8);

    const threeH2oNodes = makeFreshNodes(['O', 'H', 'H', 'O', 'H', 'H', 'O', 'H', 'H']);
    const threeH2oEdges = makeGraphEdges([[0, 1], [0, 2], [3, 4], [3, 5], [6, 7], [6, 8]]);
    const placedWater = solveMoleculeGeometry3D(threeH2oNodes, threeH2oEdges, 0);
    for (const [o, h1, h2] of [[0, 1, 2], [3, 4, 5], [6, 7, 8]]) {
      expect(angleDeg(placedWater[h1].position, placedWater[o].position, placedWater[h2].position)).toBeCloseTo(104.5, 0);
    }
    expect(minInterComponentDist(placedWater, [[0, 1, 2], [3, 4, 5], [6, 7, 8]])).toBeGreaterThanOrEqual(1.85);
    expect(maxSceneRadius(placedWater)).toBeLessThanOrEqual(6.8);
  });

  it('separates pre-positioned colliding fragments and respects lockedIds without moving locked atoms', () => {
    const nodes: GraphNode[] = [
      { id: 'o1', atomicNumber: 8, symbol: 'O', position: [0, 0, 0] },
      { id: 'h1', atomicNumber: 1, symbol: 'H', position: [0.8, 0.5, 0] },
      { id: 'h2', atomicNumber: 1, symbol: 'H', position: [-0.8, 0.5, 0] },
      { id: 'na1', atomicNumber: 11, symbol: 'Na', position: [0.1, 0.05, 0] },
    ];
    const edges: GraphEdge[] = [
      { id: 'e1', source: 'o1', target: 'h1', order: 1 },
      { id: 'e2', source: 'o1', target: 'h2', order: 1 },
    ];

    // Without locks: collides at start -> separated cleanly while preserving ~104.5° H2O
    const unlockedPlaced = solveMoleculeGeometry3D(nodes, edges, 0);
    expect(angleDeg(unlockedPlaced[1].position, unlockedPlaced[0].position, unlockedPlaced[2].position)).toBeCloseTo(104.5, 0);
    expect(minInterComponentDist(unlockedPlaced, [[0, 1, 2], [3]])).toBeGreaterThanOrEqual(1.85);

    // With lockedIds on na1: na1 stays at exact [0.1, 0.05, 0], H2O moves away
    const lockedPlaced = solveMoleculeGeometry3D(nodes, edges, 0, 110, new Set(['na1']));
    expect(lockedPlaced[3].position).toEqual([0.1, 0.05, 0]);
    expect(angleDeg(lockedPlaced[1].position, lockedPlaced[0].position, lockedPlaced[2].position)).toBeCloseTo(104.5, 0);
    expect(minInterComponentDist(lockedPlaced, [[0, 1, 2], [3]])).toBeGreaterThanOrEqual(1.85);
  });

  it('places 7-component hydrate Cu2+ + SO4^2- + 5 H2O cleanly within mini-preview bounds', () => {
    const symbols = [
      'Cu',
      'S', 'O', 'O', 'O', 'O',
      'O', 'H', 'H',
      'O', 'H', 'H',
      'O', 'H', 'H',
      'O', 'H', 'H',
      'O', 'H', 'H',
    ];
    const nodes = makeFreshNodes(symbols, 'hyd');
    const edges = deduceBondOrders(
      nodes,
      makeGraphEdges(
        [
          [1, 2], [1, 3], [1, 4], [1, 5],
          [6, 7], [6, 8],
          [9, 10], [9, 11],
          [12, 13], [12, 14],
          [15, 16], [15, 17],
          [18, 19], [18, 20],
        ],
        'hyd'
      ),
      0
    );
    const placed = solveMoleculeGeometry3D(nodes, edges, 0);
    const groups = [[0], [1, 2, 3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14], [15, 16, 17], [18, 19, 20]];
    expect(minInterComponentDist(placed, groups)).toBeGreaterThanOrEqual(1.85);
    expect(maxSceneRadius(placed)).toBeLessThanOrEqual(6.8);
    for (const [o, h1, h2] of [[6, 7, 8], [9, 10, 11], [12, 13, 14], [15, 16, 17], [18, 19, 20]]) {
      expect(angleDeg(placed[h1].position, placed[o].position, placed[h2].position)).toBeCloseTo(104.5, 0);
    }
  });

  it('solves 3D layouts cleanly for all catalog is_solution entries and the full molecule catalog', () => {
    for (const slug of ['nacl-aq', 'na2so4-aq', 'saline-aq']) {
      const mol = MOLECULE_BY_ID.get(slug)!;
      expect(mol, `Missing catalog solution ${slug}`).toBeDefined();
      const { nodes, edges } = parseRawMoleculeGraph(mol.graph_json, mol.charge);
      const comps = getConnectedComponents(nodes, edges);
      const idToIndex = new Map(nodes.map((n, idx) => [n.id, idx]));
      const groups = comps.map((c) => c.nodes.map((n) => idToIndex.get(n.id)!));
      const placed = solveMoleculeGeometry3D(
        nodes.map((n) => ({ ...n, position: [0, 0, 0] })),
        edges,
        mol.charge
      );
      expect(minInterComponentDist(placed, groups)).toBeGreaterThanOrEqual(1.85);
      expect(maxSceneRadius(placed)).toBeLessThanOrEqual(6.8);
    }

    for (const mol of MOLECULES) {
      const { nodes, edges } = parseRawMoleculeGraph(mol.graph_json, mol.charge);
      const placed = solveMoleculeGeometry3D(
        nodes.map((n) => ({ ...n, position: [0, 0, 0] })),
        edges,
        mol.charge
      );
      expect(placed.length).toBe(nodes.length);
      for (const n of placed) {
        expect(Number.isFinite(n.position[0])).toBe(true);
        expect(Number.isFinite(n.position[1])).toBe(true);
        expect(Number.isFinite(n.position[2])).toBe(true);
      }
      for (let i = 0; i < placed.length; i++) {
        for (let j = i + 1; j < placed.length; j++) {
          expect(dist(placed[i].position, placed[j].position), `Collapsed atoms in ${mol.slug}`).toBeGreaterThan(0.35);
        }
      }
    }
  });
});
