import { beforeEach, describe, expect, it } from 'vitest';
import { processImportBatch, type ImportRawMolecule } from '../../scripts/import-molecules';
import { ATOM_BY_Z, NOBLE_GAS_BY_PERIOD } from '../../src/data/atoms';
import { MISSION_BY_REWARD_Z, MISSIONS } from '../../src/data/missions';
import { MOLECULES, MOLECULE_BY_HASH } from '../../src/data/molecules';
import {
  computeCanonicalGraphHash,
  computeHillFormula,
  deduceBondOrders,
  getConnectedComponents,
  getMaxBondCapacity,
  hasRing,
  inferComponentCharges,
  isConnectedGraph,
  matchMoleculeGraph,
  parseRawMoleculeGraph,
  saturateWithHydrogens,
  type SimpleEdge,
  type SimpleNode,
} from '../../src/engine/chemistry';
import { solveMoleculeGeometry3D } from '../../src/engine/geometry3d';
import * as progression from '../../src/engine/progression';
import { useGameStore } from '../../src/store/useGameStore';
import type { GraphEdge, GraphNode, MoleculeDefinition } from '../../src/types/chemistry';
import { buildCustomGraphOnWorkbench, buildMoleculeOnWorkbench, resetStore } from './helpers/storeHelper';

function buildAdjacency(mol: MoleculeDefinition) {
  const { nodes, edges } = parseRawMoleculeGraph(mol.graph_json, mol.charge);
  const idxById = new Map(nodes.map((n, i) => [n.id, i]));
  const adj: Array<Array<{ to: number; order: number }>> = Array.from({ length: nodes.length }, () => []);
  for (const e of edges) {
    const u = idxById.get(e.source)!;
    const v = idxById.get(e.target)!;
    adj[u].push({ to: v, order: e.order });
    adj[v].push({ to: u, order: e.order });
  }
  return { nodes, edges, adj };
}

function isKetone(mol: MoleculeDefinition): boolean {
  if (mol.charge !== 0) return false;
  const { nodes, adj } = buildAdjacency(mol);
  return nodes.some((n, i) => {
    if (n.atomicNumber !== 6) return false;
    const nbrs = adj[i];
    const hasDoubleO = nbrs.some((nb) => nodes[nb.to].atomicNumber === 8 && nb.order === 2);
    const carbonNeighbors = nbrs.filter((nb) => nodes[nb.to].atomicNumber === 6).length;
    return hasDoubleO && carbonNeighbors >= 2;
  });
}

function isAliphaticAmide(mol: MoleculeDefinition): boolean {
  if (mol.charge !== 0 || mol.has_ring) return false;
  const { nodes, adj } = buildAdjacency(mol);
  return nodes.some((n, i) => {
    if (n.atomicNumber !== 6) return false;
    const nbrs = adj[i];
    const hasDoubleO = nbrs.some((nb) => nodes[nb.to].atomicNumber === 8 && nb.order === 2);
    const hasSingleN = nbrs.some((nb) => nodes[nb.to].atomicNumber === 7 && nb.order === 1);
    return hasDoubleO && hasSingleN;
  });
}

function isNitroCompound(mol: MoleculeDefinition): boolean {
  if (mol.charge !== 0) return false;
  const { nodes, adj } = buildAdjacency(mol);
  return nodes.some((n, i) => {
    if (n.atomicNumber !== 7) return false;
    const nbrs = adj[i];
    const termOs = nbrs.filter(
      (nb) => nodes[nb.to].atomicNumber === 8 && adj[nb.to].length === 1
    ).length;
    const hasC = nbrs.some((nb) => nodes[nb.to].atomicNumber === 6);
    return termOs >= 2 && hasC;
  });
}

function isDiOrTriAcid(mol: MoleculeDefinition): boolean {
  if (mol.charge !== 0) return false;
  const { nodes, adj } = buildAdjacency(mol);
  let carboxylCount = 0;
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].atomicNumber !== 6) continue;
    const nbrs = adj[i];
    const doubleO = nbrs.some(
      (nb) => nodes[nb.to].atomicNumber === 8 && nb.order === 2 && adj[nb.to].length === 1
    );
    const ohGroup = nbrs.some(
      (nb) =>
        nodes[nb.to].atomicNumber === 8 &&
        nb.order === 1 &&
        adj[nb.to].some((x) => nodes[x.to].atomicNumber === 1)
    );
    if (doubleO && ohGroup) carboxylCount++;
  }
  return carboxylCount >= 2;
}

function isCyclicEther(mol: MoleculeDefinition): boolean {
  if (mol.charge !== 0 || !mol.has_ring) return false;
  const { nodes, edges, adj } = buildAdjacency(mol);
  // An O atom with 2 single bonds to C atoms, both participating in a ring
  return nodes.some((n, i) => {
    if (n.atomicNumber !== 8 || adj[i].length !== 2) return false;
    const [a, b] = adj[i];
    if (nodes[a.to].atomicNumber !== 6 || nodes[b.to].atomicNumber !== 6) return false;
    // Check if removing edge (i, a.to) still leaves a path from i to a.to (meaning O is inside the ring)
    const remaining = edges.filter(
      (e) =>
        !((e.source === nodes[i].id && e.target === nodes[a.to].id) ||
          (e.source === nodes[a.to].id && e.target === nodes[i].id))
    );
    const visited = new Set<string>([nodes[i].id]);
    const queue = [nodes[i].id];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (cur === nodes[a.to].id) return true;
      for (const e of remaining) {
        const next = e.source === cur ? e.target : e.target === cur ? e.source : null;
        if (next && !visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
    return false;
  });
}

function isTertiaryAmine(mol: MoleculeDefinition): boolean {
  if (mol.charge !== 0) return false;
  const { nodes, adj } = buildAdjacency(mol);
  return nodes.some((n, i) => {
    if (n.atomicNumber !== 7) return false;
    const nbrs = adj[i];
    const cNbrs = nbrs.filter((nb) => nodes[nb.to].atomicNumber === 6 && nb.order === 1);
    return nbrs.length === 3 && cNbrs.length === 3;
  });
}

function isAminoAcid(mol: MoleculeDefinition): boolean {
  if (mol.charge !== 0) return false;
  const { nodes, adj } = buildAdjacency(mol);
  const hasCarboxyl = nodes.some((n, i) => {
    if (n.atomicNumber !== 6) return false;
    const doubleO = adj[i].some((nb) => nodes[nb.to].atomicNumber === 8 && nb.order === 2);
    const singleOH = adj[i].some(
      (nb) =>
        nodes[nb.to].atomicNumber === 8 &&
        nb.order === 1 &&
        adj[nb.to].some((x) => nodes[x.to].atomicNumber === 1)
    );
    return doubleO && singleOH;
  });
  const hasAmine = nodes.some((n, i) => {
    if (n.atomicNumber !== 7) return false;
    return adj[i].some((nb) => nodes[nb.to].atomicNumber === 6 && nb.order === 1);
  });
  return hasCarboxyl && hasAmine;
}

function isHaloalkane(mol: MoleculeDefinition): boolean {
  if (mol.charge !== 0 || mol.has_ring) return false;
  const halogens = new Set([9, 17, 35, 53]);
  const hasC = (mol.atom_composition[6] ?? 0) > 0;
  const hasHalogen = Object.keys(mol.atom_composition).some((z) => halogens.has(Number(z)));
  const onlyCHHal = Object.keys(mol.atom_composition).every((z) => {
    const n = Number(z);
    return n === 1 || n === 6 || halogens.has(n);
  });
  return hasC && hasHalogen && onlyCHHal;
}

function isOrganosulfur(mol: MoleculeDefinition): boolean {
  if (mol.charge !== 0) return false;
  const { nodes, adj } = buildAdjacency(mol);
  return nodes.some((n, i) => {
    if (n.atomicNumber !== 16) return false;
    return adj[i].some((nb) => nodes[nb.to].atomicNumber === 6);
  });
}

describe('R4 — F9: Solution Multi-Group Detection & 3D Geometry Separation', () => {
  beforeEach(() => {
    resetStore('fr');
  });

  it('T1-F9-01: catalog contains >=3 valid multi-fragment solution molecules (is_solution: true)', () => {
    const solutions = MOLECULES.filter((m) => m.is_solution === true);
    expect(solutions.length).toBeGreaterThanOrEqual(3);

    for (const sol of solutions) {
      const { nodes, edges } = parseRawMoleculeGraph(sol.graph_json, sol.charge);
      const comps = getConnectedComponents(nodes, edges);
      expect(comps.length, `Solution ${sol.slug} must have >=2 components`).toBeGreaterThanOrEqual(2);
      expect(sol.formula.trim().length).toBeGreaterThan(0);
      expect(MOLECULE_BY_HASH.get(sol.canonical_graph_hash)?.id).toBe(sol.id);
    }
  });

  it('T1-F9-02: store workbench detects disconnected solution molecule via public actions', () => {
    const solutions = MOLECULES.filter((m) => m.is_solution === true);
    expect(solutions.length).toBeGreaterThan(0);
    const target = solutions[0];

    buildMoleculeOnWorkbench(target.id, { unlockRequired: true });
    const state = useGameStore.getState();
    expect(state.lastMatchedMoleculeId).toBe(target.id);
    expect(state.discoveredMolecules[target.id]).toBeDefined();
  });

  it('T1-F9-03: computeCanonicalGraphHash is permutation-invariant across disconnected components', () => {
    const nodesA: SimpleNode[] = [
      { id: 'n1', atomicNumber: 11, symbol: 'Na' },
      { id: 'n2', atomicNumber: 17, symbol: 'Cl' },
    ];
    const nodesB = nodesA.slice().reverse();
    const hA = computeCanonicalGraphHash(nodesA, [], 0);
    const hB = computeCanonicalGraphHash(nodesB, [], 0);
    expect(hA).toBe(hB);
    expect(hA).toContain('||');

    const map = new Map<string, MoleculeDefinition>();
    const fakeSol = { id: 'nacl-aq', canonical_graph_hash: hA } as MoleculeDefinition;
    map.set(hA, fakeSol);
    expect(matchMoleculeGraph(nodesB, [], 0, map)?.id).toBe('nacl-aq');
  });

  it('T1-F9-04: deduceBondOrders & inferComponentCharges handle counter-ion polyatomic pairs', () => {
    // 1. Na+ + CN- -> C≡N triple bond (order 3)
    const cnNodes: SimpleNode[] = [
      { id: 'na', atomicNumber: 11, symbol: 'Na' },
      { id: 'c', atomicNumber: 6, symbol: 'C' },
      { id: 'n', atomicNumber: 7, symbol: 'N' },
    ];
    const cnEdges: SimpleEdge[] = [{ id: 'e1', source: 'c', target: 'n', order: 1 }];
    const cnDeduced = deduceBondOrders(cnNodes, cnEdges, 0);
    expect(cnDeduced[0].order).toBe(3);

    // 2. NH4+ + NO3- -> NH4+ [1,1,1,1], NO3- [1,1,2]
    const nh4no3Nodes: SimpleNode[] = [
      { id: 'n1', atomicNumber: 7, symbol: 'N' },
      { id: 'h1', atomicNumber: 1, symbol: 'H' },
      { id: 'h2', atomicNumber: 1, symbol: 'H' },
      { id: 'h3', atomicNumber: 1, symbol: 'H' },
      { id: 'h4', atomicNumber: 1, symbol: 'H' },
      { id: 'n2', atomicNumber: 7, symbol: 'N' },
      { id: 'o1', atomicNumber: 8, symbol: 'O' },
      { id: 'o2', atomicNumber: 8, symbol: 'O' },
      { id: 'o3', atomicNumber: 8, symbol: 'O' },
    ];
    const nh4no3Edges: SimpleEdge[] = [
      { id: 'b1', source: 'n1', target: 'h1', order: 1 },
      { id: 'b2', source: 'n1', target: 'h2', order: 1 },
      { id: 'b3', source: 'n1', target: 'h3', order: 1 },
      { id: 'b4', source: 'n1', target: 'h4', order: 1 },
      { id: 'b5', source: 'n2', target: 'o1', order: 1 },
      { id: 'b6', source: 'n2', target: 'o2', order: 1 },
      { id: 'b7', source: 'n2', target: 'o3', order: 1 },
    ];
    const comps = getConnectedComponents(nh4no3Nodes, nh4no3Edges);
    expect(inferComponentCharges(comps, 0)).toEqual([1, -1]);
    const nh4no3Deduced = deduceBondOrders(nh4no3Nodes, nh4no3Edges, 0);
    expect(nh4no3Deduced.slice(0, 4).map((e) => e.order)).toEqual([1, 1, 1, 1]);
    expect(nh4no3Deduced.slice(4).map((e) => e.order).sort((a, b) => a - b)).toEqual([1, 1, 2]);

    // 3. 2 Na+ + SO3^2- -> SO3^2- bond orders [1, 1, 2]
    const so3Nodes: SimpleNode[] = [
      { id: 'na1', atomicNumber: 11, symbol: 'Na' },
      { id: 'na2', atomicNumber: 11, symbol: 'Na' },
      { id: 's', atomicNumber: 16, symbol: 'S' },
      { id: 'o1', atomicNumber: 8, symbol: 'O' },
      { id: 'o2', atomicNumber: 8, symbol: 'O' },
      { id: 'o3', atomicNumber: 8, symbol: 'O' },
    ];
    const so3Edges: SimpleEdge[] = [
      { id: 's1', source: 's', target: 'o1', order: 1 },
      { id: 's2', source: 's', target: 'o2', order: 1 },
      { id: 's3', source: 's', target: 'o3', order: 1 },
    ];
    const so3Deduced = deduceBondOrders(so3Nodes, so3Edges, 0);
    expect(so3Deduced.map((e) => e.order).sort((a, b) => a - b)).toEqual([1, 1, 2]);
  });

  it('T1-F9-05: solveMoleculeGeometry3D separates all catalog solution fragments without overlap', () => {
    const solutions = MOLECULES.filter((m) => m.is_solution === true);
    expect(solutions.length).toBeGreaterThanOrEqual(3);

    for (const sol of solutions) {
      const parsed = parseRawMoleculeGraph(sol.graph_json, sol.charge);
      const initial: GraphNode[] = parsed.nodes.map((n) => ({ ...n, position: [0, 0, 0] }));
      const solved = solveMoleculeGeometry3D(initial, parsed.edges, sol.charge, 110);

      for (const nd of solved) {
        expect(nd.position.every(Number.isFinite)).toBe(true);
      }

      // Centroid ~ [0, 0, 0]
      const mean = solved.reduce(
        (acc, nd) => [acc[0] + nd.position[0], acc[1] + nd.position[1], acc[2] + nd.position[2]],
        [0, 0, 0]
      );
      expect(Math.hypot(mean[0] / solved.length, mean[1] / solved.length, mean[2] / solved.length)).toBeLessThan(
        0.05
      );

      // Min inter-component distance >= 1.85
      const comps = getConnectedComponents(solved, parsed.edges);
      for (let i = 0; i < comps.length; i++) {
        for (let j = i + 1; j < comps.length; j++) {
          for (const a of comps[i].nodes) {
            for (const b of comps[j].nodes) {
              const d = Math.hypot(
                a.position[0] - b.position[0],
                a.position[1] - b.position[1],
                a.position[2] - b.position[2]
              );
              expect(d, `${sol.slug} comp ${i} vs ${j}`).toBeGreaterThanOrEqual(1.85);
            }
          }
        }
      }
    }
  });

  it('T1-F9-06: scripts/import-molecules.ts accepts flagged is_solution multi-component entries', () => {
    const entry: ImportRawMolecule = {
      slug: 'test-kbr-solution-e2e',
      name_fr: 'Bromure de potassium aqueux (test)',
      name_en: 'Potassium bromide solution (test)',
      is_solution: true,
      graph: {
        nodes: [
          { id: 'k1', symbol: 'K' },
          { id: 'br1', symbol: 'Br' },
        ],
        edges: [],
      },
    };
    const res = processImportBatch([entry]);
    expect(res.rejected).toEqual([]);
    expect(res.accepted.length).toBe(1);
    expect((res.accepted[0] as unknown as Record<string, unknown>).is_solution).toBe(true);
  });

  it('T2-F9-01: disconnected graph NOT in catalog does not falsely match (lastMatchedMoleculeId === null)', () => {
    useGameStore.setState({ unlockedAtoms: [1, 2] });
    buildCustomGraphOnWorkbench([{ symbol: 'H' }, { symbol: 'H' }], []);
    const state = useGameStore.getState();
    expect(state.lastMatchedMoleculeId).toBeNull();
    expect(Object.keys(state.discoveredMolecules)).toEqual([]);
  });

  it('T2-F9-02: solution graph with wrong global charge does not match neutral solution', () => {
    const neutralSol = MOLECULES.find((m) => m.is_solution === true && m.charge === 0);
    expect(neutralSol).toBeDefined();

    useGameStore.setState({
      unlockedAtoms: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 16, 17, 19, 20],
    });
    const parsed = parseRawMoleculeGraph(neutralSol!.graph_json, 0);
    const nodesSpec = parsed.nodes.map((n) => ({ symbol: n.symbol }));
    const idxMap = new Map(parsed.nodes.map((n, i) => [n.id, i]));
    const edgesSpec = parsed.edges.map((e): [number, number] => [idxMap.get(e.source)!, idxMap.get(e.target)!]);

    buildCustomGraphOnWorkbench(nodesSpec, edgesSpec, -1);
    expect(useGameStore.getState().lastMatchedMoleculeId).not.toBe(neutralSol!.id);
  });

  it('T2-F9-03: noisy edges (self-loops, duplicate reversed edges, dangling IDs) are sanitized cleanly', () => {
    const cleanNodes: SimpleNode[] = [
      { id: 'na', atomicNumber: 11, symbol: 'Na' },
      { id: 'o', atomicNumber: 8, symbol: 'O' },
      { id: 'h', atomicNumber: 1, symbol: 'H' },
    ];
    const cleanEdges: SimpleEdge[] = [{ id: 'e1', source: 'o', target: 'h', order: 1 }];
    const noisyEdges: SimpleEdge[] = [
      { id: 'e1', source: 'o', target: 'h', order: 1 },
      { id: 'dup', source: 'h', target: 'o', order: 1 },
      { id: 'loop', source: 'o', target: 'o', order: 1 },
      { id: 'dang', source: 'o', target: 'ghost', order: 1 },
    ];

    expect(computeCanonicalGraphHash(cleanNodes, noisyEdges, 0)).toBe(
      computeCanonicalGraphHash(cleanNodes, cleanEdges, 0)
    );
    expect(deduceBondOrders(cleanNodes, noisyEdges, 0).length).toBe(1);
  });

  it('T2-F9-04: solveMoleculeGeometry3D preserves lockedIds during multi-component separation', () => {
    const nodes: GraphNode[] = [
      { id: 'a1', atomicNumber: 11, symbol: 'Na', position: [0.1, 0.05, 0] },
      { id: 'a2', atomicNumber: 17, symbol: 'Cl', position: [0.15, 0.05, 0] },
    ];
    const solved = solveMoleculeGeometry3D(nodes, [], 0, 110, new Set(['a1']));
    const locked = solved.find((n) => n.id === 'a1')!;
    const other = solved.find((n) => n.id === 'a2')!;
    expect(locked.position).toEqual([0.1, 0.05, 0]);
    const dist = Math.hypot(
      locked.position[0] - other.position[0],
      locked.position[1] - other.position[1],
      locked.position[2] - other.position[2]
    );
    expect(dist).toBeGreaterThanOrEqual(1.85);
  });

  it('T2-F9-05: saturateWithHydrogens does not over-hydrogenate Na+ + Cl- or catalog is_solution molecules', () => {
    const naclNodes: GraphNode[] = [
      { id: 'na', atomicNumber: 11, symbol: 'Na', position: [0, 0, 0] },
      { id: 'cl', atomicNumber: 17, symbol: 'Cl', position: [2, 0, 0] },
    ];
    let seq = 1;
    const naclRes = saturateWithHydrogens(naclNodes, [], 0, () => `h${seq++}`, MOLECULES);
    expect(naclRes.addedCount).toBe(0);

    const solutions = MOLECULES.filter((m) => m.is_solution === true);
    expect(solutions.length).toBeGreaterThanOrEqual(3);
    for (const sol of solutions) {
      const parsed = parseRawMoleculeGraph(sol.graph_json, sol.charge);
      const gNodes: GraphNode[] = parsed.nodes.map((n, i) => ({ ...n, position: [i * 1.5, 0, 0] }));
      const gEdges: GraphEdge[] = parsed.edges.map((e) => ({ ...e }));
      const res = saturateWithHydrogens(gNodes, gEdges, sol.charge, () => `hx${seq++}`, MOLECULES);
      expect(res.addedCount, `Solution ${sol.slug} over-hydrogenated`).toBe(0);
    }
  });

  it('T2-F9-06: getConnectedComponents handles empty graph, Ca2+ + 2 Cl-, and 6+ identical fragments cleanly', () => {
    expect(getConnectedComponents([], [])).toEqual([]);

    const caCl2Nodes: SimpleNode[] = [
      { id: 'ca', atomicNumber: 20, symbol: 'Ca' },
      { id: 'cl1', atomicNumber: 17, symbol: 'Cl' },
      { id: 'cl2', atomicNumber: 17, symbol: 'Cl' },
    ];
    expect(getConnectedComponents(caCl2Nodes, []).length).toBe(3);

    // 6 H2O fragments forward vs reversed -> identical hash
    const sixNodes: SimpleNode[] = [];
    const sixEdges: SimpleEdge[] = [];
    for (let i = 0; i < 6; i++) {
      sixNodes.push(
        { id: `o${i}`, atomicNumber: 8, symbol: 'O' },
        { id: `ha${i}`, atomicNumber: 1, symbol: 'H' },
        { id: `hb${i}`, atomicNumber: 1, symbol: 'H' }
      );
      sixEdges.push(
        { id: `e${i}a`, source: `o${i}`, target: `ha${i}`, order: 1 },
        { id: `e${i}b`, source: `o${i}`, target: `hb${i}`, order: 1 }
      );
    }
    expect(getConnectedComponents(sixNodes, sixEdges).length).toBe(6);
    expect(computeCanonicalGraphHash(sixNodes, sixEdges, 0)).toBe(
      computeCanonicalGraphHash(sixNodes.slice().reverse(), sixEdges.slice().reverse(), 0)
    );
  });
});

describe('R4 — F10: Organic Families Catalog Completeness & Chemical Validity', () => {
  it('T1-F10-01: catalog covers all newly audited organic families', () => {
    expect(MOLECULES.some(isAliphaticAmide), 'Missing aliphatic amide').toBe(true);
    expect(MOLECULES.some(isNitroCompound), 'Missing nitro compound').toBe(true);
    expect(MOLECULES.filter(isKetone).length, 'Expected >=2 ketones').toBeGreaterThanOrEqual(2);
    expect(MOLECULES.some(isDiOrTriAcid), 'Missing diacid/triacid').toBe(true);
    expect(MOLECULES.some(isCyclicEther), 'Missing cyclic ether').toBe(true);
    expect(MOLECULES.some(isTertiaryAmine), 'Missing tertiary amine').toBe(true);
    expect(MOLECULES.filter(isAminoAcid).length, 'Expected >=2 amino acids').toBeGreaterThanOrEqual(2);
    expect(MOLECULES.filter(isHaloalkane).length, 'Expected >=2 haloalkanes').toBeGreaterThanOrEqual(2);
    expect(MOLECULES.some(isOrganosulfur), 'Missing organosulfur').toBe(true);

    // Substituted / polycyclic aromatics beyond plain benzene
    const aromaticRings = MOLECULES.filter((m) => m.has_ring && (m.atom_composition[6] ?? 0) >= 6);
    expect(aromaticRings.length).toBeGreaterThanOrEqual(6);
  });

  it('T1-F10-02: unique slugs, unique canonical hashes, and non-empty FR/EN/formula metadata across all molecules', () => {
    const slugs = new Set<string>();
    const hashes = new Set<string>();
    for (const m of MOLECULES) {
      expect(slugs.has(m.slug), `Duplicate slug ${m.slug}`).toBe(false);
      expect(hashes.has(m.canonical_graph_hash), `Duplicate hash on ${m.slug}`).toBe(false);
      slugs.add(m.slug);
      hashes.add(m.canonical_graph_hash);
      expect(m.name_fr.trim().length).toBeGreaterThan(0);
      expect(m.name_en.trim().length).toBeGreaterThan(0);
      expect(m.formula.trim().length).toBeGreaterThan(0);
    }
  });

  it('T1-F10-03: strict valence & bond order validity for every molecule in catalog', () => {
    for (const m of MOLECULES) {
      const { nodes, edges } = parseRawMoleculeGraph(m.graph_json, m.charge);
      const deg = new Map<string, number>();
      for (const n of nodes) deg.set(n.id, 0);
      for (const e of edges) {
        deg.set(e.source, (deg.get(e.source) ?? 0) + 1);
        deg.set(e.target, (deg.get(e.target) ?? 0) + 1);
      }
      for (const n of nodes) {
        const cap = getMaxBondCapacity(n.atomicNumber, 'strict', m.charge, Boolean(m.is_solution));
        expect(deg.get(n.id) ?? 0, `${m.slug} atom ${n.symbol}`).toBeLessThanOrEqual(cap);
      }
      const deduced = deduceBondOrders(nodes, edges, m.charge);
      expect(deduced.map((e) => e.order)).toEqual(m.graph_json.edges.map((e) => e.order ?? 1));
    }
  });

  it('T1-F10-04: constitutional isomer groups are auto-detected consistently', () => {
    const byHill = new Map<string, MoleculeDefinition[]>();
    for (const m of MOLECULES) {
      const { nodes } = parseRawMoleculeGraph(m.graph_json, m.charge);
      const hill = computeHillFormula(nodes, m.charge);
      const list = byHill.get(hill) ?? [];
      list.push(m);
      byHill.set(hill, list);
    }

    let isomerGroupCount = 0;
    for (const [hill, group] of byHill.entries()) {
      if (group.length >= 2) {
        isomerGroupCount++;
        const hashes = new Set(group.map((g) => g.canonical_graph_hash));
        expect(hashes.size).toBe(group.length);
        for (const m of group) {
          expect(m.isomer_group_key, `Molecule ${m.slug} hill ${hill}`).toBe(hill);
        }
      } else {
        expect(group[0].isomer_group_key).toBeNull();
      }
    }
    expect(isomerGroupCount).toBeGreaterThanOrEqual(4);
  });

  it('T1-F10-05: every catalog molecule solves to finite non-overlapping 3D VSEPR geometry', () => {
    for (const m of MOLECULES) {
      const { nodes, edges } = parseRawMoleculeGraph(m.graph_json, m.charge);
      const seeded: GraphNode[] = nodes.map((n) => ({ ...n, position: [0, 0, 0] }));
      const solved = solveMoleculeGeometry3D(seeded, edges, m.charge, 110);
      for (const nd of solved) {
        expect(nd.position.every(Number.isFinite), `Non-finite coords in ${m.slug}`).toBe(true);
      }
      for (let i = 0; i < solved.length; i++) {
        for (let j = i + 1; j < solved.length; j++) {
          const d = Math.hypot(
            solved[i].position[0] - solved[j].position[0],
            solved[i].position[1] - solved[j].position[1],
            solved[i].position[2] - solved[j].position[2]
          );
          expect(d, `Overlap in ${m.slug}`).toBeGreaterThan(0.35);
        }
      }
    }
  });

  it('T2-F10-01: edge atom counts stay within 2..35 across all molecules', () => {
    for (const m of MOLECULES) {
      expect(m.atom_count, m.slug).toBeGreaterThanOrEqual(2);
      expect(m.atom_count, m.slug).toBeLessThanOrEqual(35);
    }
  });

  it('T2-F10-02: min_period_required matches max element period (and >=3 when is_ion)', () => {
    for (const m of MOLECULES) {
      let maxP = 1;
      for (const zStr of Object.keys(m.atom_composition)) {
        const atom = ATOM_BY_Z.get(Number(zStr))!;
        if (atom.period > maxP) maxP = atom.period;
      }
      const expected = m.is_ion ? Math.max(3, maxP) : maxP;
      expect(m.min_period_required, m.slug).toBe(expected);
    }
  });

  it('T2-F10-03: molar_mass is positive and consistent with ATOM_BY_Z atomic masses', () => {
    for (const m of MOLECULES) {
      expect(m.academic_info_json.molar_mass).toBeGreaterThan(0);
      let sum = 0;
      for (const [zStr, count] of Object.entries(m.atom_composition)) {
        sum += ATOM_BY_Z.get(Number(zStr))!.atomic_mass * count;
      }
      expect(Math.abs(m.academic_info_json.molar_mass - sum), m.slug).toBeLessThan(0.05);
    }
  });

  it('T2-F10-04: importer rejects disconnected non-solution, >35 atoms, noble-gas bonds, -mab biologics, and inorganic salts', () => {
    const badEntries: ImportRawMolecule[] = [
      {
        slug: 'bad-disconnected-non-sol',
        name_fr: 'Non-connexe',
        name_en: 'Disconnected',
        is_solution: false,
        graph: { nodes: [{ id: 'a', symbol: 'H' }, { id: 'b', symbol: 'H' }], edges: [] },
      },
      {
        slug: 'bad-too-big',
        name_fr: 'Trop grande',
        name_en: 'Too big',
        graph: {
          nodes: Array.from({ length: 36 }, (_, i) => ({ id: `c${i}`, symbol: 'C' })),
          edges: Array.from({ length: 35 }, (_, i) => ({ source: `c${i}`, target: `c${i + 1}` })),
        },
      },
      {
        slug: 'bad-noble-bond',
        name_fr: 'Gaz noble lié',
        name_en: 'Noble bonded',
        graph: {
          nodes: [{ id: 'he', symbol: 'He' }, { id: 'h', symbol: 'H' }],
          edges: [{ source: 'he', target: 'h' }],
        },
      },
      {
        slug: 'bad-biologic-mab',
        name_fr: 'Adalimumab',
        name_en: 'Adalimumab',
        graph: { nodes: [{ id: 'c1', symbol: 'C' }, { id: 'c2', symbol: 'C' }], edges: [{ source: 'c1', target: 'c2' }] },
      },
      {
        slug: 'bad-salt-flag',
        name_fr: 'Sel inorganique',
        name_en: 'Inorganic salt',
        is_inorganic_salt: true,
        graph: { nodes: [{ id: 'n1', symbol: 'C' }, { id: 'n2', symbol: 'O' }], edges: [{ source: 'n1', target: 'n2' }] },
      },
    ];
    const goodSolution: ImportRawMolecule = {
      slug: 'good-sol-test-t2',
      name_fr: 'Solution test',
      name_en: 'Test solution',
      is_solution: true,
      graph: { nodes: [{ id: 'li', symbol: 'Li' }, { id: 'f', symbol: 'F' }], edges: [] },
    };

    const res = processImportBatch([...badEntries, goodSolution]);
    expect(res.rejected.length).toBe(5);
    expect(res.accepted.length).toBe(1);
    expect(res.accepted[0].slug).toBe('good-sol-test-t2');
  });

  it('T2-F10-05: saturateWithHydrogens on heavy skeletons of new organic families yields exact catalog match', () => {
    const candidates = [
      MOLECULES.find(isAliphaticAmide),
      MOLECULES.find(isNitroCompound),
      MOLECULES.find(isDiOrTriAcid),
      MOLECULES.find(isCyclicEther),
    ].filter((m): m is MoleculeDefinition => Boolean(m));
    expect(candidates.length).toBe(4);

    let seq = 1;
    for (const mol of candidates) {
      const parsed = parseRawMoleculeGraph(mol.graph_json, mol.charge);
      const heavyNodes: GraphNode[] = parsed.nodes
        .filter((n) => n.atomicNumber !== 1)
        .map((n, i) => ({ ...n, position: [i * 1.4, 0, 0] }));
      const heavyIds = new Set(heavyNodes.map((n) => n.id));
      const heavyEdges: GraphEdge[] = parsed.edges.filter(
        (e) => heavyIds.has(e.source) && heavyIds.has(e.target)
      );

      let curNodes = heavyNodes;
      let curEdges = heavyEdges;
      for (let step = 0; step < 3; step++) {
        const res = saturateWithHydrogens(curNodes, curEdges, mol.charge, () => `hs_${seq++}`, MOLECULES);
        curNodes = res.nodes;
        curEdges = res.edges;
        if (computeCanonicalGraphHash(curNodes, curEdges, mol.charge) === mol.canonical_graph_hash) break;
      }
      expect(computeCanonicalGraphHash(curNodes, curEdges, mol.charge), mol.slug).toBe(
        mol.canonical_graph_hash
      );
    }
  });
});

describe('R4 — F11: Mission Progression Alignment & Anti-Softlock', () => {
  beforeEach(() => {
    resetStore('fr');
  });

  it('T1-F11-01: zero softlocks — simulateFullProgression(MISSIONS, MOLECULES) reaches 118/118 atoms', () => {
    const res = progression.simulateFullProgression(MISSIONS, MOLECULES);
    expect(res.unreachedAtoms).toEqual([]);
    expect(res.unclaimedMissions).toEqual([]);
    expect(res.unlockedAtoms.size).toBe(118);
    expect(res.currentPeriod).toBe(7);
  });

  it('T1-F11-02: late-game missions (Z=110..117) require near-total catalog discovery (>=85% of catalog)', () => {
    const p7TotalMissions = MISSIONS.filter(
      (m) =>
        m.mission_type === 'total_molecules' &&
        m.reward_atomic_number !== null &&
        m.reward_atomic_number >= 110 &&
        m.reward_atomic_number <= 117
    );
    expect(p7TotalMissions.length).toBeGreaterThanOrEqual(1);
    const maxTarget = Math.max(...p7TotalMissions.map((m) => m.params_json.targetCount ?? 0));
    expect(maxTarget / MOLECULES.length).toBeGreaterThanOrEqual(0.85);
  });

  it('T1-F11-03: 117 missions cover Z=2..118 uniquely with 7 noble-gas period gates', () => {
    expect(MISSIONS.length).toBe(117);
    const zs = new Set(MISSIONS.map((m) => m.reward_atomic_number));
    expect(zs.size).toBe(117);
    for (let z = 2; z <= 118; z++) expect(zs.has(z)).toBe(true);
    for (let p = 1; p <= 7; p++) {
      const gate = MISSIONS.find((m) => m.is_period_gate && m.required_period === p);
      expect(gate?.reward_atomic_number).toBe(NOBLE_GAS_BY_PERIOD[p]);
    }
  });

  it('T1-F11-04: period gates block claiming Period 2 missions until He (gate-p1) is unlocked', () => {
    buildMoleculeOnWorkbench('h2');
    expect(useGameStore.getState().claimMission('unlock-z8')).toBe(false);
    expect(useGameStore.getState().claimMission('gate-p1')).toBe(true);
    expect(useGameStore.getState().claimMission('unlock-z8')).toBe(true);
    expect(useGameStore.getState().unlockedAtoms).toContain(8);
  });

  it('T1-F11-05: cannot finish late Period 7 (Z=117 / Z=118) with only 50% of MOLECULES', () => {
    const halfCatalog = MOLECULES.slice(0, Math.floor(MOLECULES.length * 0.5));
    const res = progression.simulateFullProgression(MISSIONS, halfCatalog);
    expect(res.unlockedAtoms.has(117)).toBe(false);
    expect(res.unlockedAtoms.has(118)).toBe(false);
  });

  it('T2-F11-01: Period Gates P1..P7 unlock exact noble gases 2, 10, 18, 36, 54, 86, 118', () => {
    const expected: Record<number, number> = { 1: 2, 2: 10, 3: 18, 4: 36, 5: 54, 6: 86, 7: 118 };
    for (const [pStr, z] of Object.entries(expected)) {
      const gate = MISSIONS.find((m) => m.is_period_gate && m.required_period === Number(pStr));
      expect(gate).toBeDefined();
      expect(gate!.reward_atomic_number).toBe(z);
    }
  });

  it('T2-F11-02: Period 7 cannot complete without Quiz 3D & Daily Challenge diversity', () => {
    const unlockedAtoms = new Set<number>([1]);
    const discoveredMolecules = new Set<string>();
    const claimedMissions = new Set<string>();
    let currentPeriod = 1;

    for (let round = 0; round < 100; round++) {
      let changed = false;
      for (const mol of MOLECULES) {
        if (!discoveredMolecules.has(mol.id) && progression.isMoleculeCraftable(mol, unlockedAtoms, currentPeriod)) {
          discoveredMolecules.add(mol.id);
          changed = true;
        }
      }
      for (const m of MISSIONS) {
        if (claimedMissions.has(m.id) || m.required_period > currentPeriod) continue;
        const evalRes = progression.evaluateMissionProgress(
          m,
          {
            unlockedAtoms,
            discoveredMolecules,
            currentPeriod,
            dailyCompletionsCount: 0,
            quizCompletionsCount: 0,
          } as progression.PlayerProgressSnapshot & { quizCompletionsCount: number },
          MOLECULES
        );
        if (evalRes.isComplete) {
          claimedMissions.add(m.id);
          if (m.reward_atomic_number !== null) unlockedAtoms.add(m.reward_atomic_number);
          currentPeriod = progression.computeCurrentPeriod(unlockedAtoms);
          changed = true;
        }
      }
      if (!changed) break;
    }

    const quizOrDaily = MISSIONS.filter(
      (m) => m.mission_type === 'quiz_3d' || m.mission_type === 'daily_streak'
    );
    expect(quizOrDaily.length).toBeGreaterThanOrEqual(2);
    for (const m of quizOrDaily) {
      expect(claimedMissions.has(m.id)).toBe(false);
    }
    expect(unlockedAtoms.has(118)).toBe(false);
  });

  it('T2-F11-03: Z=118 (gate-p7) strictly requires all 117 other atoms (incomplete at 116, complete at 117)', () => {
    const gateP7 = MISSIONS.find((m) => m.id === 'gate-p7')!;
    expect(gateP7.params_json.targetCount).toBe(117);

    const atoms116 = new Set<number>(Array.from({ length: 116 }, (_, i) => i + 1));
    expect(
      progression.evaluateMissionProgress(
        gateP7,
        { unlockedAtoms: atoms116, discoveredMolecules: new Set(), currentPeriod: 7, dailyCompletionsCount: 0 },
        MOLECULES
      ).isComplete
    ).toBe(false);

    const atoms117 = new Set<number>(Array.from({ length: 117 }, (_, i) => i + 1));
    expect(
      progression.evaluateMissionProgress(
        gateP7,
        { unlockedAtoms: atoms117, discoveredMolecules: new Set(), currentPeriod: 7, dailyCompletionsCount: 0 },
        MOLECULES
      ).isComplete
    ).toBe(true);
  });

  it('T2-F11-04: every specific_molecule and discover_with_atom mission in Period P is satisfiable with Period <= P atoms', () => {
    const atomsUpToPeriod = (p: number) =>
      new Set(
        Array.from({ length: 118 }, (_, i) => i + 1).filter((z) => (ATOM_BY_Z.get(z)?.period ?? 99) <= p)
      );

    for (const m of MISSIONS) {
      const pool = atomsUpToPeriod(m.required_period);
      if (m.mission_type === 'specific_molecule') {
        const mol = MOLECULES.find((x) => x.slug === m.params_json.moleculeSlug);
        expect(mol, `Missing target for ${m.id}`).toBeDefined();
        expect(
          progression.isMoleculeCraftable(mol!, pool, m.required_period),
          `Mission ${m.id} uncraftable in P${m.required_period}`
        ).toBe(true);
      } else if (m.mission_type === 'discover_with_atom') {
        const z = m.params_json.atomicNumber!;
        const target = m.params_json.targetCount ?? 1;
        const craftableCount = MOLECULES.filter(
          (mol) =>
            (mol.atom_composition[z] ?? 0) > 0 &&
            progression.isMoleculeCraftable(mol, pool, m.required_period)
        ).length;
        expect(craftableCount, `Mission ${m.id} needs ${target}, has ${craftableCount}`).toBeGreaterThanOrEqual(
          target
        );
      }
    }
  });

  it('T2-F11-05: ATOM_BY_Z.unlock_order_hint matches MISSION_BY_REWARD_Z.description_fr for Z=2..118', () => {
    for (let z = 2; z <= 118; z++) {
      expect(ATOM_BY_Z.get(z)?.unlock_order_hint).toBe(MISSION_BY_REWARD_Z.get(z)?.description_fr);
    }
  });
});
