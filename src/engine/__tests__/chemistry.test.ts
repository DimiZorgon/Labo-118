import { describe, expect, it } from 'vitest';
import { ATOMS } from '../../data/atoms';
import { MOLECULES, MOLECULE_BY_HASH, MOLECULE_BY_ID, TIER_REWARD_NA } from '../../data/molecules';
import {
  canAcceptMoreBonds,
  computeCanonicalGraphHash,
  computeDisplayFormula,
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
} from '../chemistry';
import { getContrastTextColor } from '../../utils/colorContrast';
import { splitFormulaAndCharge } from '../../utils/formatFormula';
import type { GraphEdge, GraphNode, MoleculeDefinition } from '../../types/chemistry';

function makeNodes(symbols: string[]): GraphNode[] {
  return symbols.map((symbol, i) => {
    const atom = ATOMS.find((a) => a.symbol === symbol)!;
    return {
      id: `n${i}`,
      atomicNumber: atom.atomic_number,
      symbol,
      position: [i * 1.2, 0, 0],
    };
  });
}

function makeEdges(pairs: [number, number][]): GraphEdge[] {
  return pairs.map(([u, v], i) => ({
    id: `e${i}`,
    source: `n${u}`,
    target: `n${v}`,
    order: 1,
  }));
}

describe('Chemistry Engine — Bond Order Deduction', () => {
  it('deduces O=C=O double bonds for CO2', () => {
    const nodes = makeNodes(['C', 'O', 'O']);
    const edges = deduceBondOrders(nodes, makeEdges([[0, 1], [0, 2]]), 0);
    expect(edges.map((e) => e.order)).toEqual([2, 2]);
  });

  it('deduces C≡O triple bond for CO', () => {
    const nodes = makeNodes(['C', 'O']);
    const edges = deduceBondOrders(nodes, makeEdges([[0, 1]]), 0);
    expect(edges[0].order).toBe(3);
  });

  it('deduces N≡N triple bond for N2 and O=O double bond for O2', () => {
    const n2 = deduceBondOrders(makeNodes(['N', 'N']), makeEdges([[0, 1]]), 0);
    const o2 = deduceBondOrders(makeNodes(['O', 'O']), makeEdges([[0, 1]]), 0);
    expect(n2[0].order).toBe(3);
    expect(o2[0].order).toBe(2);
  });

  it('deduces H-C≡N for HCN', () => {
    const nodes = makeNodes(['H', 'C', 'N']);
    const edges = deduceBondOrders(nodes, makeEdges([[0, 1], [1, 2]]), 0);
    expect(edges[0].order).toBe(1);
    expect(edges[1].order).toBe(3);
  });

  it('deduces C=C for ethylene and C≡C for acetylene', () => {
    const ethene = deduceBondOrders(
      makeNodes(['C', 'C', 'H', 'H', 'H', 'H']),
      makeEdges([[0, 1], [0, 2], [0, 3], [1, 4], [1, 5]]),
      0
    );
    expect(ethene[0].order).toBe(2);

    const ethyne = deduceBondOrders(
      makeNodes(['C', 'C', 'H', 'H']),
      makeEdges([[0, 1], [0, 2], [1, 3]]),
      0
    );
    expect(ethyne[0].order).toBe(3);
  });

  it('deduces 3 alternating double bonds in Benzene Kekulé ring', () => {
    const mol = MOLECULE_BY_ID.get('benzene')!;
    const ccEdges = mol.graph_json.edges.filter(
      (e) => e.source.startsWith('a') && e.target.startsWith('a')
    );
    const doubleCount = ccEdges.filter((e) => e.order === 2).length;
    const singleCount = ccEdges.filter((e) => e.order === 1).length;
    expect(doubleCount).toBe(3);
    expect(singleCount).toBe(3);
  });

  it('deduces ionic polyatomic bonds correctly (SO4 2-, CO3 2-, NO3-, NH4+, OH-)', () => {
    const so4 = MOLECULE_BY_ID.get('so4-2minus')!;
    expect(so4.graph_json.edges.filter((e) => e.order === 2).length).toBe(2);
    expect(so4.graph_json.edges.filter((e) => e.order === 1).length).toBe(2);

    const co3 = MOLECULE_BY_ID.get('co3-2minus')!;
    expect(co3.graph_json.edges.filter((e) => e.order === 2).length).toBe(1);
    expect(co3.graph_json.edges.filter((e) => e.order === 1).length).toBe(2);

    const no3 = MOLECULE_BY_ID.get('no3-minus')!;
    expect(no3.graph_json.edges.filter((e) => e.order === 2).length).toBe(1);
    expect(no3.graph_json.edges.filter((e) => e.order === 1).length).toBe(2);

    const nh4 = MOLECULE_BY_ID.get('nh4-plus')!;
    expect(nh4.graph_json.edges.every((e) => e.order === 1)).toBe(true);

    const oh = MOLECULE_BY_ID.get('oh-minus')!;
    expect(oh.graph_json.edges[0].order).toBe(1);

    const cn = MOLECULE_BY_ID.get('cn-minus')!;
    expect(cn.graph_json.edges[0].order).toBe(3);

    const n2o = MOLECULE_BY_ID.get('n2o')!;
    expect(n2o.graph_json.edges.map((e) => e.order).sort()).toEqual([1, 3]);

    const no2 = MOLECULE_BY_ID.get('no2')!;
    expect(no2.graph_json.edges.map((e) => e.order).sort()).toEqual([1, 2]);
  });
});

describe('Chemistry Engine — Canonical Graph Hash & Isomers', () => {
  it('produces identical hash regardless of node ordering/relabeling', () => {
    const ethanol = MOLECULE_BY_ID.get('ethanol')!;
    const parsed1 = parseRawMoleculeGraph(ethanol.graph_json, 0);
    const reversedNodes = [...parsed1.nodes].reverse().map((n, idx) => ({
      ...n,
      id: `ren_${idx}_${n.id}`,
    }));
    const idMap = new Map(parsed1.nodes.map((n, i) => [n.id, reversedNodes[parsed1.nodes.length - 1 - i].id]));
    const remappedEdges = [...parsed1.edges].reverse().map((e, i) => ({
      id: `re_${i}`,
      source: idMap.get(e.target)!,
      target: idMap.get(e.source)!,
      order: 1 as const,
    }));

    const h1 = computeCanonicalGraphHash(parsed1.nodes, parsed1.edges, 0);
    const h2 = computeCanonicalGraphHash(reversedNodes, remappedEdges, 0);
    expect(h1).toBe(h2);
  });

  it('distinguishes all constitutional isomer pairs while grouping them under same isomer_group_key', () => {
    const pairs: [string, string][] = [
      ['ethanol', 'dimethyl-ether'],
      ['propan-1-ol', 'propan-2-ol'],
      ['acetone', 'propanal'],
      ['acetic-acid', 'methyl-formate'],
      ['butane', 'isobutane'],
      ['but-1-ene', 'but-2-ene'],
      ['but-2-ene', 'cyclobutane'],
      ['hydroquinone', 'resorcinol'],
    ];

    for (const [idA, idB] of pairs) {
      const a = MOLECULE_BY_ID.get(idA)!;
      const b = MOLECULE_BY_ID.get(idB)!;
      expect(a, `Missing molecule ${idA}`).toBeDefined();
      expect(b, `Missing molecule ${idB}`).toBeDefined();
      expect(a.canonical_graph_hash).not.toBe(b.canonical_graph_hash);
      expect(a.isomer_group_key).not.toBeNull();
      expect(a.isomer_group_key).toBe(b.isomer_group_key);
    }
  });

  it('distinguishes neutral molecule from charged ion with same connectivity (e.g., HCN vs CN- vs CO vs NO+)', () => {
    const cnNeutral = computeCanonicalGraphHash(makeNodes(['C', 'N']), makeEdges([[0, 1]]), 0);
    const cnAnion = computeCanonicalGraphHash(makeNodes(['C', 'N']), makeEdges([[0, 1]]), -1);
    expect(cnNeutral).not.toBe(cnAnion);
  });

  it('collapses bond-order / stereoisomer variants with identical connectivity onto the same hash', () => {
    const nodes = makeNodes(['C', 'C', 'H', 'H', 'H', 'H']);
    const e1 = makeEdges([[0, 1], [0, 2], [0, 3], [1, 4], [1, 5]]);
    const e2 = e1.map((e, idx) => (idx === 0 ? { ...e, order: 2 as const } : e));
    expect(computeCanonicalGraphHash(nodes, e1, 0)).toBe(computeCanonicalGraphHash(nodes, e2, 0));
  });
});

describe('Chemistry Engine — Strict vs Simplified Valence & Fill H', () => {
  it('strict mode enforces valence cap on H, O, C, and noble gases; simplified mode relaxes heavy atoms', () => {
    // Neutral O with 2 bonds (H2O)
    const h2oNodes = makeNodes(['O', 'H', 'H']);
    const h2oEdges = makeEdges([[0, 1], [0, 2]]);
    expect(canAcceptMoreBonds('n0', h2oNodes, h2oEdges, 'strict', 0)).toBe(false);
    expect(canAcceptMoreBonds('n0', h2oNodes, h2oEdges, 'simplified', 0)).toBe(true);
    // With charge +1 (H3O+), strict mode ALLOWS 3rd bond on O!
    expect(canAcceptMoreBonds('n0', h2oNodes, h2oEdges, 'strict', 1)).toBe(true);
    // H is saturated at 1 bond in both modes
    expect(canAcceptMoreBonds('n1', h2oNodes, h2oEdges, 'strict', 0)).toBe(false);
    // Noble gases (He) never accept bonds
    const heNodes = makeNodes(['He']);
    expect(canAcceptMoreBonds('n0', heNodes, [], 'strict', 0)).toBe(false);
    expect(canAcceptMoreBonds('n0', heNodes, [], 'simplified', 0)).toBe(false);
  });

  it('allows XeF2 in strict mode while keeping inert noble gases at capacity zero', () => {
    expect(getMaxBondCapacity(54, 'strict', 0, false)).toBe(2);
    for (const z of [2, 10, 18, 36, 86, 118]) {
      expect(getMaxBondCapacity(z, 'strict', 0, false)).toBe(0);
    }
    const xef2 = MOLECULE_BY_ID.get('xef2');
    expect(xef2).toBeDefined();
    const parsed = parseRawMoleculeGraph(xef2!.graph_json, xef2!.charge);
    const xeNode = parsed.nodes.find((node) => node.symbol === 'Xe')!;
    const xeDegree = parsed.edges.filter((edge) =>
      edge.source === xeNode.id || edge.target === xeNode.id
    ).length;
    expect(xeDegree).toBeLessThanOrEqual(getMaxBondCapacity(54, 'strict', 0, false));
  });

  it('Fill H builds Ethanol from C-C-O skeleton and Ammonium from N with charge +1', () => {
    let counter = 0;
    const idGen = () => `fh_${counter++}`;

    const ccoNodes = makeNodes(['C', 'C', 'O']);
    const ccoEdges = makeEdges([[0, 1], [1, 2]]);
    const saturated = saturateWithHydrogens(ccoNodes, ccoEdges, 0, idGen);
    expect(saturated.addedCount).toBe(6);
    const hash = computeCanonicalGraphHash(saturated.nodes, saturated.edges, 0);
    expect(MOLECULE_BY_HASH.get(hash)?.slug).toBe('ethanol');

    const nNode = makeNodes(['N']);
    const nh4 = saturateWithHydrogens(nNode, [], 1, idGen);
    expect(nh4.addedCount).toBe(4);
    const nh4Hash = computeCanonicalGraphHash(nh4.nodes, nh4.edges, 1);
    expect(MOLECULE_BY_HASH.get(nh4Hash)?.slug).toBe('nh4-plus');

    // Negative charge prefers electronegative O over C (methoxide CH3O-, not CH2OH-)
    const coNodes = makeNodes(['C', 'O']);
    const coEdges = makeEdges([[0, 1]]);
    const methoxide = saturateWithHydrogens(coNodes, coEdges, -1, idGen);
    expect(methoxide.addedCount).toBe(3);
    const oEdges = methoxide.edges.filter((e) => e.source === 'n1' || e.target === 'n1');
    expect(oEdges.length).toBe(1); // O only bonded to C, carries formal -1
  });

  it('splits ionic formulas accurately without stealing subscripts into charges', () => {
    expect(splitFormulaAndCharge('NH4+', 1)).toEqual({ body: 'NH4', chargeText: '+' });
    expect(splitFormulaAndCharge('NH4+')).toEqual({ body: 'NH4', chargeText: '+' });
    expect(splitFormulaAndCharge('NO3-', -1)).toEqual({ body: 'NO3', chargeText: '-' });
    expect(splitFormulaAndCharge('NO3-')).toEqual({ body: 'NO3', chargeText: '-' });
    expect(splitFormulaAndCharge('HCO3-', -1)).toEqual({ body: 'HCO3', chargeText: '-' });
    expect(splitFormulaAndCharge('HCO3-')).toEqual({ body: 'HCO3', chargeText: '-' });
    expect(splitFormulaAndCharge('SO42-', -2)).toEqual({ body: 'SO4', chargeText: '2-' });
    expect(splitFormulaAndCharge('SO42-')).toEqual({ body: 'SO4', chargeText: '2-' });
    expect(splitFormulaAndCharge('PO43-', -3)).toEqual({ body: 'PO4', chargeText: '3-' });
    expect(splitFormulaAndCharge('PO43-')).toEqual({ body: 'PO4', chargeText: '3-' });
    expect(splitFormulaAndCharge('SO4^2-')).toEqual({ body: 'SO4', chargeText: '2-' });
    expect(splitFormulaAndCharge('H3O+', 1)).toEqual({ body: 'H3O', chargeText: '+' });
    expect(splitFormulaAndCharge('OH-', -1)).toEqual({ body: 'OH', chargeText: '-' });
    expect(splitFormulaAndCharge('Ca2+')).toEqual({ body: 'Ca', chargeText: '2+' });
  });

  it('computes high-contrast text color accurately even when RGB channels are 00', () => {
    expect(getContrastTextColor('#000000')).toBe('#ffffff');
    expect(getContrastTextColor('#006985')).toBe('#ffffff');
    expect(getContrastTextColor('#420066')).toBe('#ffffff');
    expect(getContrastTextColor('#00c900')).toBe('#18181b');
    expect(getContrastTextColor('#f8fafc')).toBe('#18181b');
    expect(getContrastTextColor('#f5d927')).toBe('#18181b');
  });

  it('handles empty graphs, disconnected graphs, and duplicate/self-loop edges safely', () => {
    expect(computeCanonicalGraphHash([], [], 0)).toBe('EMPTY');
    expect(computeHillFormula([], 0)).toBe('');
    expect(computeDisplayFormula([], 0)).toBe('');
    expect(isConnectedGraph([], [])).toBe(false);
    expect(hasRing([], [])).toBe(false);

    const twoH = makeNodes(['H', 'H']);
    expect(isConnectedGraph(twoH, [])).toBe(false);
    const noisyEdges: GraphEdge[] = [
      { id: 'e1', source: 'n0', target: 'n0', order: 1 }, // self-loop
      { id: 'e2', source: 'n0', target: 'n1', order: 1 },
      { id: 'e3', source: 'n1', target: 'n0', order: 1 }, // duplicate reversed
    ];
    const clean = deduceBondOrders(twoH, noisyEdges, 0);
    expect(clean.length).toBe(1);
    expect(hasRing(twoH, noisyEdges)).toBe(false);
  });
});

describe('Seed Dataset Integrity (90+ Molecules & 118 Elements)', () => {
  it('contains all 118 unique elements with valid properties', () => {
    expect(ATOMS.length).toBe(118);
    const zSet = new Set(ATOMS.map((a) => a.atomic_number));
    const symSet = new Set(ATOMS.map((a) => a.symbol));
    expect(zSet.size).toBe(118);
    expect(symSet.size).toBe(118);
    for (let z = 1; z <= 118; z++) {
      expect(zSet.has(z)).toBe(true);
    }
    for (const a of ATOMS) {
      const maxAllowed = a.allowed_valences.length > 0 ? Math.max(...a.allowed_valences) : 0;
      if (a.atomic_number !== 54) {
        expect(a.max_valence, `Inconsistent max_valence on ${a.symbol}`).toBeGreaterThanOrEqual(
          maxAllowed
        );
      }
    }
  });

  it('all seed molecules have unique slugs, unique canonical hashes, calibrated R1 rewards, valid solution invariants, and are buildable in Strict mode', () => {
    expect(MOLECULES.length).toBe(1158);
    expect(MOLECULE_BY_HASH.size).toBe(1158);
    expect(MOLECULE_BY_ID.size).toBe(1158);
    const slugs = new Set<string>();
    const hashes = new Set<string>();

    for (const m of MOLECULES) {
      expect(slugs.has(m.slug), `Duplicate slug: ${m.slug}`).toBe(false);
      expect(hashes.has(m.canonical_graph_hash), `Duplicate hash for ${m.slug}`).toBe(false);
      slugs.add(m.slug);
      hashes.add(m.canonical_graph_hash);

      expect(m.reward_na, `Uncalibrated reward_na on ${m.slug}`).toBe(
        TIER_REWARD_NA[m.difficulty_tier as 1 | 2 | 3 | 4 | 5]
      );

      const { nodes, edges } = parseRawMoleculeGraph(m.graph_json, m.charge);
      const components = getConnectedComponents(nodes, edges);
      if (m.is_solution) {
        expect(components.length, `Solution must have >= 2 components: ${m.slug}`).toBeGreaterThanOrEqual(2);
        expect(m.isomer_group_key, `Solution must not enter isomer groups: ${m.slug}`).toBeNull();
        expect(m.min_period_required, `Solution min_period_required < 3: ${m.slug}`).toBeGreaterThanOrEqual(3);
      } else {
        expect(isConnectedGraph(nodes, edges), `Disconnected molecule: ${m.slug}`).toBe(true);
      }
      expect(m.atom_count).toBe(nodes.length);
      expect(m.academic_info_json.molar_mass).toBeGreaterThan(1);

      const deg = new Map<string, number>();
      for (const n of nodes) deg.set(n.id, 0);
      for (const e of edges) {
        deg.set(e.source, (deg.get(e.source) ?? 0) + 1);
        deg.set(e.target, (deg.get(e.target) ?? 0) + 1);
      }
      for (const n of nodes) {
        expect(
          deg.get(n.id)!,
          `Node ${n.symbol} exceeds Strict mode cap in ${m.slug}`
        ).toBeLessThanOrEqual(getMaxBondCapacity(n.atomicNumber, 'strict', m.charge, Boolean(m.is_solution)));
      }
    }
  });
});

describe('Chemistry Engine — Expanded Molecules, Ions & Smart H Autocompletion', () => {
  it('deduces accurate bond orders for new polyatomic ions and metal oxo species', () => {
    expect(MOLECULE_BY_ID.get('no-plus')!.graph_json.edges.map((e) => e.order)).toEqual([3]);
    expect(MOLECULE_BY_ID.get('no2-plus')!.graph_json.edges.map((e) => e.order)).toEqual([2, 2]);
    expect(MOLECULE_BY_ID.get('no2-minus')!.graph_json.edges.map((e) => e.order).sort()).toEqual([1, 2]);
    expect(MOLECULE_BY_ID.get('n3-minus')!.graph_json.edges.map((e) => e.order)).toEqual([2, 2]);
    expect(MOLECULE_BY_ID.get('so3-2minus')!.graph_json.edges.map((e) => e.order).sort()).toEqual([1, 1, 2]);
    expect(MOLECULE_BY_ID.get('clo3-minus')!.graph_json.edges.map((e) => e.order).sort()).toEqual([1, 2, 2]);
    expect(MOLECULE_BY_ID.get('clo4-minus')!.graph_json.edges.map((e) => e.order).sort()).toEqual([1, 2, 2, 2]);
    expect(MOLECULE_BY_ID.get('mno4-minus')!.graph_json.edges.map((e) => e.order).sort()).toEqual([1, 2, 2, 2]);
    expect(MOLECULE_BY_ID.get('cro4-2minus')!.graph_json.edges.map((e) => e.order).sort()).toEqual([1, 1, 2, 2]);
  });

  it('catalog-aware saturateWithHydrogens handles Benzene -> Cyclohexene -> Cyclohexane, alkynes -> alkanes, Paracetamol, Cisplatin, and preserves finished ions', () => {
    let uid = 0;
    const idGen = () => `cat_h_${uid++}`;

    // Click through the catalogued hydrogenation stages: Benzene -> Cyclohexene -> Cyclohexane.
    const c6Ring = makeNodes(['C', 'C', 'C', 'C', 'C', 'C']);
    const c6Edges = makeEdges([[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]]);
    const step1 = saturateWithHydrogens(c6Ring, c6Edges, 0, idGen, MOLECULES);
    expect(step1.addedCount).toBe(6);
    expect(step1.hasMoreHydrogenation).toBe(true);
    expect(MOLECULE_BY_HASH.get(computeCanonicalGraphHash(step1.nodes, step1.edges, 0))?.slug).toBe('benzene');

    // click 2 = Cyclohexene (10H), click 3 = Cyclohexane (12H)
    const step2 = saturateWithHydrogens(step1.nodes, step1.edges, 0, idGen, MOLECULES);
    expect(step2.addedCount).toBe(4);
    expect(step2.hasMoreHydrogenation).toBe(true);
    expect(MOLECULE_BY_HASH.get(computeCanonicalGraphHash(step2.nodes, step2.edges, 0))?.slug).toBe('cyclohexene');

    const step3 = saturateWithHydrogens(step2.nodes, step2.edges, 0, idGen, MOLECULES);
    expect(step3.addedCount).toBe(2);
    expect(step3.hasMoreHydrogenation).toBe(false);
    expect(MOLECULE_BY_HASH.get(computeCanonicalGraphHash(step3.nodes, step3.edges, 0))?.slug).toBe('cyclohexane');

    // 2. C-C -> Acetylene -> Ethylene -> Ethane
    const cc = makeNodes(['C', 'C']);
    const ccEdge = makeEdges([[0, 1]]);
    const sAce = saturateWithHydrogens(cc, ccEdge, 0, idGen, MOLECULES);
    expect(MOLECULE_BY_HASH.get(computeCanonicalGraphHash(sAce.nodes, sAce.edges, 0))?.slug).toBe('c2h2');
    const sEth = saturateWithHydrogens(sAce.nodes, sAce.edges, 0, idGen, MOLECULES);
    expect(MOLECULE_BY_HASH.get(computeCanonicalGraphHash(sEth.nodes, sEth.edges, 0))?.slug).toBe('c2h4');
    const sEtha = saturateWithHydrogens(sEth.nodes, sEth.edges, 0, idGen, MOLECULES);
    expect(MOLECULE_BY_HASH.get(computeCanonicalGraphHash(sEtha.nodes, sEtha.edges, 0))?.slug).toBe('c2h6');

    // 3. Paracetamol heavy skeleton -> exact Paracetamol
    const para = MOLECULE_BY_ID.get('paracetamol')!;
    const paraParsed = parseRawMoleculeGraph(para.graph_json, 0);
    const paraHeavyNodes: GraphNode[] = paraParsed.nodes
      .filter((n) => n.atomicNumber !== 1)
      .map((n, i) => ({ ...n, position: [i, 0, 0] }));
    const paraHeavyIds = new Set(paraHeavyNodes.map((n) => n.id));
    const paraHeavyEdges: GraphEdge[] = paraParsed.edges.filter(
      (e) => paraHeavyIds.has(e.source) && paraHeavyIds.has(e.target)
    );
    const paraSat = saturateWithHydrogens(paraHeavyNodes, paraHeavyEdges, 0, idGen, MOLECULES);
    expect(MOLECULE_BY_HASH.get(computeCanonicalGraphHash(paraSat.nodes, paraSat.edges, 0))?.slug).toBe('paracetamol');

    // 4. Finished ion SO4 2- is NOT corrupted by Fill H
    const so4 = MOLECULE_BY_ID.get('so4-2minus')!;
    const so4Parsed = parseRawMoleculeGraph(so4.graph_json, -2);
    const so4Nodes: GraphNode[] = so4Parsed.nodes.map((n, i) => ({ ...n, position: [i, 0, 0] }));
    const so4Sat = saturateWithHydrogens(so4Nodes, so4Parsed.edges, -2, idGen, MOLECULES);
    expect(so4Sat.addedCount).toBe(0);
  });

  it('pure chemical fallback handles carbonyls, carboxyls, acetate ion, and H2SO4 without catalog', () => {
    let uid = 0;
    const idGen = () => `pure_h_${uid++}`;

    // C-C(O)(O) neutral -> Acetic acid (4H), charge -1 -> Acetate ion (3H)
    const ccoo = makeNodes(['C', 'C', 'O', 'O']);
    const ccooEdges = makeEdges([[0, 1], [1, 2], [1, 3]]);
    const acetic = saturateWithHydrogens(ccoo, ccooEdges, 0, idGen);
    expect(acetic.addedCount).toBe(4);
    expect(MOLECULE_BY_HASH.get(computeCanonicalGraphHash(acetic.nodes, acetic.edges, 0))?.slug).toBe('acetic-acid');

    const acetate = saturateWithHydrogens(ccoo, ccooEdges, -1, idGen);
    expect(acetate.addedCount).toBe(3);
    expect(MOLECULE_BY_HASH.get(computeCanonicalGraphHash(acetate.nodes, acetate.edges, -1))?.slug).toBe('acetate-minus');

    // S + 4 O neutral -> H2SO4 (2H)
    const so4 = makeNodes(['S', 'O', 'O', 'O', 'O']);
    const so4Edges = makeEdges([[0, 1], [0, 2], [0, 3], [0, 4]]);
    const h2so4 = saturateWithHydrogens(so4, so4Edges, 0, idGen);
    expect(h2so4.addedCount).toBe(2);
    expect(MOLECULE_BY_HASH.get(computeCanonicalGraphHash(h2so4.nodes, h2so4.edges, 0))?.slug).toBe('h2so4');
  });
});

describe('Chemistry Engine — Multi-Component Solutions & Fragment Decomposition', () => {
  it('getConnectedComponents decomposes disconnected graphs deterministically and filters noisy edges', () => {
    expect(getConnectedComponents([], [])).toEqual([]);

    const nodes = makeNodes(['O', 'H', 'H', 'Na', 'Cl']);
    const edges: GraphEdge[] = [
      ...makeEdges([[0, 1], [0, 2]]),
      { id: 'loop', source: 'n3', target: 'n3', order: 1 },
      { id: 'dup', source: 'n1', target: 'n0', order: 1 },
      { id: 'dangling', source: 'n0', target: 'missing', order: 1 },
    ];
    const comps = getConnectedComponents(nodes, edges);
    expect(comps).toHaveLength(3);
    expect(comps[0].nodes.map((n) => n.id)).toEqual(['n0', 'n1', 'n2']);
    expect(comps[0].edges).toHaveLength(2);
    expect(comps[1].nodes.map((n) => n.id)).toEqual(['n3']);
    expect(comps[1].edges).toHaveLength(0);
    expect(comps[2].nodes.map((n) => n.id)).toEqual(['n4']);
    expect(comps[2].edges).toHaveLength(0);
  });

  it('canAcceptMoreBonds allows counter-ion hypervalence (H3O+ in H2O + Cl-) only in multi-component solutions', () => {
    const h2o = makeNodes(['O', 'H', 'H']);
    const h2oEdges = makeEdges([[0, 1], [0, 2]]);
    expect(canAcceptMoreBonds('n0', h2o, h2oEdges, 'strict', 0)).toBe(false);

    const h2oCl = makeNodes(['O', 'H', 'H', 'Cl']);
    expect(canAcceptMoreBonds('n0', h2oCl, h2oEdges, 'strict', 0)).toBe(true);

    const bh3Na = makeNodes(['B', 'H', 'H', 'H', 'Na']);
    const bh3Edges = makeEdges([[0, 1], [0, 2], [0, 3]]);
    expect(canAcceptMoreBonds('n0', bh3Na, bh3Edges, 'strict', 0)).toBe(true);
  });

  it('inferComponentCharges & deduceBondOrders handle neutralized counter-ion pairs and multi-fragment solutions', () => {
    // 1. Na+ + CN- -> triple bond on C≡N
    const naCnNodes = makeNodes(['Na', 'C', 'N']);
    const naCnEdges = deduceBondOrders(naCnNodes, makeEdges([[1, 2]]), 0);
    expect(naCnEdges[0].order).toBe(3);

    // 2. NO+ + Cl- -> triple bond on N≡O+
    const noClNodes = makeNodes(['N', 'O', 'Cl']);
    const noClEdges = deduceBondOrders(noClNodes, makeEdges([[0, 1]]), 0);
    expect(noClEdges[0].order).toBe(3);

    // 3. CO + H2O -> triple bond on C≡O
    const coH2oNodes = makeNodes(['C', 'O', 'O', 'H', 'H']);
    const coH2oEdges = deduceBondOrders(coH2oNodes, makeEdges([[0, 1], [2, 3], [2, 4]]), 0);
    expect(coH2oEdges.map((e) => e.order)).toEqual([3, 1, 1]);

    // 4. 2 Na+ + SO3^2- -> sulfite [1, 1, 2]
    const na2So3Nodes = makeNodes(['Na', 'Na', 'S', 'O', 'O', 'O']);
    const na2So3Edges = deduceBondOrders(na2So3Nodes, makeEdges([[2, 3], [2, 4], [2, 5]]), 0);
    expect(na2So3Edges.map((e) => e.order).sort()).toEqual([1, 1, 2]);

    // 5. Na+ + NO2- -> nitrite [1, 2]
    const naNo2Nodes = makeNodes(['Na', 'N', 'O', 'O']);
    const naNo2Edges = deduceBondOrders(naNo2Nodes, makeEdges([[1, 2], [1, 3]]), 0);
    expect(naNo2Edges.map((e) => e.order).sort()).toEqual([1, 2]);

    // 6. NH4+ + NO3- -> NH4+ all single, NO3- [1, 1, 2]
    const nh4No3Nodes = makeNodes(['N', 'H', 'H', 'H', 'H', 'N', 'O', 'O', 'O']);
    const nh4No3Edges = deduceBondOrders(
      nh4No3Nodes,
      makeEdges([[0, 1], [0, 2], [0, 3], [0, 4], [5, 6], [5, 7], [5, 8]]),
      0
    );
    expect(nh4No3Edges.slice(0, 4).every((e) => e.order === 1)).toBe(true);
    expect(nh4No3Edges.slice(4).map((e) => e.order).sort()).toEqual([1, 1, 2]);

    // 7. 2 Na+ + H2O + SO3^2- -> [1, 1, 0, -2]
    const hydratedSulfiteNodes = makeNodes(['Na', 'Na', 'O', 'H', 'H', 'S', 'O', 'O', 'O']);
    const hydratedSulfiteEdges = makeEdges([[2, 3], [2, 4], [5, 6], [5, 7], [5, 8]]);
    const comps = getConnectedComponents(hydratedSulfiteNodes, hydratedSulfiteEdges);
    expect(inferComponentCharges(comps, 0)).toEqual([1, 1, 0, -2]);
    const hydratedDeduced = deduceBondOrders(hydratedSulfiteNodes, hydratedSulfiteEdges, 0);
    expect(hydratedDeduced.slice(2).map((e) => e.order).sort()).toEqual([1, 1, 2]);

    // 8. H3O+ + Cl-, 2 H2O, Ca2+ + 2 Cl-, Na+ + Cl-
    expect(
      inferComponentCharges(
        getConnectedComponents(makeNodes(['O', 'H', 'H', 'H', 'Cl']), makeEdges([[0, 1], [0, 2], [0, 3]])),
        0
      )
    ).toEqual([1, -1]);
    expect(
      inferComponentCharges(
        getConnectedComponents(makeNodes(['Ca', 'Cl', 'Cl']), []),
        0
      )
    ).toEqual([2, -1, -1]);
    expect(
      inferComponentCharges(
        getConnectedComponents(makeNodes(['Na', 'Cl']), []),
        0
      )
    ).toEqual([1, -1]);
  });

  it('computeCanonicalGraphHash is permutation-invariant for identical disconnected components and distinguishes H3O+ + OH- from 2 H2O', () => {
    // 3 Benzenes (12^3 = 1728 > old searchBudget 256): reversed node order must yield identical hash!
    const benz = MOLECULE_BY_ID.get('benzene')!;
    const bp = parseRawMoleculeGraph(benz.graph_json, 0);
    const threeBenzNodes: GraphNode[] = [];
    const threeBenzEdges: GraphEdge[] = [];
    for (let copy = 0; copy < 3; copy++) {
      for (const n of bp.nodes) {
        threeBenzNodes.push({ ...n, id: `c${copy}_${n.id}`, position: [copy * 5, 0, 0] });
      }
      for (const e of bp.edges) {
        threeBenzEdges.push({
          ...e,
          id: `c${copy}_${e.id}`,
          source: `c${copy}_${e.source}`,
          target: `c${copy}_${e.target}`,
        });
      }
    }
    const hBenzForward = computeCanonicalGraphHash(threeBenzNodes, threeBenzEdges, 0);
    const revNodes = threeBenzNodes.slice().reverse().map((n, idx) => ({ ...n, id: `r_${idx}_${n.id}` }));
    const idMap = new Map(threeBenzNodes.map((n, i) => [n.id, revNodes[threeBenzNodes.length - 1 - i].id]));
    const revEdges = threeBenzEdges.slice().reverse().map((e, i) => ({
      ...e,
      id: `re_${i}`,
      source: idMap.get(e.target)!,
      target: idMap.get(e.source)!,
    }));
    expect(computeCanonicalGraphHash(revNodes, revEdges, 0)).toBe(hBenzForward);

    // 6 H2O (6! = 720 > old searchBudget 256)
    const sixWaterNodes: GraphNode[] = [];
    const sixWaterEdges: GraphEdge[] = [];
    for (let copy = 0; copy < 6; copy++) {
      const base = copy * 3;
      const wNodes = makeNodes(['O', 'H', 'H']).map((n, idx) => ({ ...n, id: `w${copy}_${idx}` }));
      sixWaterNodes.push(...wNodes);
      sixWaterEdges.push(
        { id: `we_${base}_0`, source: wNodes[0].id, target: wNodes[1].id, order: 1 },
        { id: `we_${base}_1`, source: wNodes[0].id, target: wNodes[2].id, order: 1 }
      );
    }
    const h6Forward = computeCanonicalGraphHash(sixWaterNodes, sixWaterEdges, 0);
    const h6Rev = computeCanonicalGraphHash(sixWaterNodes.slice().reverse(), sixWaterEdges.slice().reverse(), 0);
    expect(h6Rev).toBe(h6Forward);

    // 2 H2O vs H3O+ + OH- (both H4O2, charge 0)
    const twoH2O = computeCanonicalGraphHash(
      makeNodes(['O', 'H', 'H', 'O', 'H', 'H']),
      makeEdges([[0, 1], [0, 2], [3, 4], [3, 5]]),
      0
    );
    const h3oOh = computeCanonicalGraphHash(
      makeNodes(['O', 'H', 'H', 'H', 'O', 'H']),
      makeEdges([[0, 1], [0, 2], [0, 3], [4, 5]]),
      0
    );
    expect(twoH2O).not.toBe(h3oOh);

    // Na+ + Cl- (disconnected solution) vs NaCl (connected salt)
    const naclSolid = MOLECULE_BY_ID.get('nacl')!;
    const naclSolutionHash = computeCanonicalGraphHash(makeNodes(['Na', 'Cl']), [], 0);
    expect(naclSolutionHash).not.toBe(naclSolid.canonical_graph_hash);
  });

  it('saturateWithHydrogens handles multi-component solutions accurately in Layer B and Layer A', () => {
    let uid = 0;
    const idGen = () => `sol_h_${uid++}`;

    // Layer B: Na+ + Cl- -> 0 H added (no spurious HCl!)
    const naClSat = saturateWithHydrogens(makeNodes(['Na', 'Cl']), [], 0, idGen);
    expect(naClSat.addedCount).toBe(0);

    // Layer B: Ca2+ + 2 Cl- -> 0 H added
    const caCl2Sat = saturateWithHydrogens(makeNodes(['Ca', 'Cl', 'Cl']), [], 0, idGen);
    expect(caCl2Sat.addedCount).toBe(0);

    // Layer B: 2 Na+ + SO4^2- -> 0 H added
    const na2So4Sat = saturateWithHydrogens(
      makeNodes(['Na', 'Na', 'S', 'O', 'O', 'O', 'O']),
      makeEdges([[2, 3], [2, 4], [2, 5], [2, 6]]),
      0,
      idGen
    );
    expect(na2So4Sat.addedCount).toBe(0);

    // Layer B: 2 O -> 2 H2O (4 H added)
    const twoO = saturateWithHydrogens(makeNodes(['O', 'O']), [], 0, idGen);
    expect(twoO.addedCount).toBe(4);
    expect(getConnectedComponents(twoO.nodes, twoO.edges)).toHaveLength(2);

    // Layer B: H2O + Cl at charge 0 -> H3O+ + Cl- (1 H added to O, 0 to Cl)
    const h2oClSat = saturateWithHydrogens(
      makeNodes(['O', 'H', 'H', 'Cl']),
      makeEdges([[0, 1], [0, 2]]),
      0,
      idGen
    );
    expect(h2oClSat.addedCount).toBe(1);
    const h2oClComps = getConnectedComponents(h2oClSat.nodes, h2oClSat.edges);
    expect(h2oClComps.map((c) => c.nodes.length).sort()).toEqual([1, 4]);

    // Layer A: catalog solution H3O+ + Cl-
    const h3oClNodes = makeNodes(['O', 'H', 'H', 'H', 'Cl']);
    const h3oClEdges = makeEdges([[0, 1], [0, 2], [0, 3]]);
    const h3oClHash = computeCanonicalGraphHash(h3oClNodes, h3oClEdges, 0);
    const h3oClDef: MoleculeDefinition = {
      ...MOLECULE_BY_ID.get('h2o')!,
      id: 'hcl-aq',
      slug: 'hcl-aq',
      formula: 'H3O+ + Cl-',
      canonical_graph_hash: h3oClHash,
      charge: 0,
      is_ion: false,
      is_solution: true,
      atom_count: 5,
      graph_json: {
        nodes: h3oClNodes.map((n) => ({ id: n.id, symbol: n.symbol })),
        edges: h3oClEdges.map((e) => ({ source: e.source, target: e.target, order: e.order })),
      },
    };
    const catResult = saturateWithHydrogens(makeNodes(['O', 'Cl']), [], 0, idGen, [h3oClDef]);
    expect(catResult.addedCount).toBe(3);
    expect(computeCanonicalGraphHash(catResult.nodes, catResult.edges, 0)).toBe(h3oClHash);

    // Finished catalog solution is not over-saturated
    const alreadyDone = saturateWithHydrogens(h3oClNodes, h3oClEdges, 0, idGen, [h3oClDef]);
    expect(alreadyDone.addedCount).toBe(0);
  });

  it('matchMoleculeGraph matches both single molecules and multi-component solutions', () => {
    expect(matchMoleculeGraph([], [], 0, MOLECULE_BY_HASH)).toBeNull();

    const water = matchMoleculeGraph(
      makeNodes(['O', 'H', 'H']),
      makeEdges([[0, 1], [0, 2]]),
      0,
      MOLECULE_BY_HASH
    );
    expect(water?.slug).toBe('h2o');

    const twoH2oNodes = makeNodes(['O', 'H', 'H', 'O', 'H', 'H']);
    const twoH2oEdges = makeEdges([[0, 1], [0, 2], [3, 4], [3, 5]]);
    const twoH2oHash = computeCanonicalGraphHash(twoH2oNodes, twoH2oEdges, 0);
    const twoH2oDef: MoleculeDefinition = {
      ...MOLECULE_BY_ID.get('h2o')!,
      id: 'two-h2o',
      slug: 'two-h2o',
      formula: '2 H2O',
      canonical_graph_hash: twoH2oHash,
      is_solution: true,
      atom_count: 6,
      graph_json: {
        nodes: twoH2oNodes.map((n) => ({ id: n.id, symbol: n.symbol })),
        edges: twoH2oEdges.map((e) => ({ source: e.source, target: e.target, order: e.order })),
      },
    };
    const customMap = new Map(MOLECULE_BY_HASH);
    customMap.set(twoH2oHash, twoH2oDef);

    // Match with reversed node order
    const matched = matchMoleculeGraph(
      twoH2oNodes.slice().reverse(),
      twoH2oEdges.slice().reverse(),
      0,
      customMap
    );
    expect(matched?.slug).toBe('two-h2o');
  });

  it('regressions: saturates disconnected unsaturated organic/carboxylate skeletons accurately (Layer B & with catalog)', () => {
    let uid = 0;
    const idGen = () => `reg_h_${uid++}`;

    // 1. C-C + O (charge=0) -> C2H6 + H2O (8 H total)
    for (const catalog of [undefined, MOLECULES]) {
      const ccO = saturateWithHydrogens(
        makeNodes(['C', 'C', 'O']),
        makeEdges([[0, 1]]),
        0,
        idGen,
        catalog
      );
      expect(ccO.addedCount).toBe(8);
      const comps = getConnectedComponents(ccO.nodes, ccO.edges);
      expect(comps).toHaveLength(2);
      expect(comps.map((c) => c.nodes.length).sort((a, b) => a - b)).toEqual([3, 8]);
    }

    // 2. C-C-O + O (charge=0) -> C2H5OH + H2O (8 H total)
    for (const catalog of [undefined, MOLECULES]) {
      const ccoO = saturateWithHydrogens(
        makeNodes(['C', 'C', 'O', 'O']),
        makeEdges([[0, 1], [1, 2]]),
        0,
        idGen,
        catalog
      );
      expect(ccoO.addedCount).toBe(8);
      const comps = getConnectedComponents(ccoO.nodes, ccoO.edges);
      expect(comps).toHaveLength(2);
      expect(comps.map((c) => c.nodes.length).sort((a, b) => a - b)).toEqual([3, 9]);
    }

    // 3. Na + C-C(=O)-O (charge=0) -> Na+ + CH3COO- (3 H on methyl C, 0 H on anionic O-)
    for (const catalog of [undefined, MOLECULES]) {
      const naAcetate = saturateWithHydrogens(
        makeNodes(['Na', 'C', 'C', 'O', 'O']),
        makeEdges([[1, 2], [2, 3], [2, 4]]),
        0,
        idGen,
        catalog
      );
      expect(naAcetate.addedCount).toBe(3);
      const c0HCount = naAcetate.edges.filter(
        (e) =>
          (e.source === 'n1' || e.target === 'n1') &&
          e.source !== 'n2' &&
          e.target !== 'n2'
      ).length;
      expect(c0HCount).toBe(3);
      // Both oxygens remain degree 1 (no H added to carboxylate O-)
      const o1Deg = naAcetate.edges.filter((e) => e.source === 'n3' || e.target === 'n3').length;
      const o2Deg = naAcetate.edges.filter((e) => e.source === 'n4' || e.target === 'n4').length;
      expect(o1Deg).toBe(1);
      expect(o2Deg).toBe(1);
      expect(naAcetate.edges.map((e) => e.order).sort((a, b) => a - b)).toEqual([1, 1, 1, 1, 1, 2]);
    }

    // 4. Na + C-N (charge=0) & single C-N (charge=-1) -> Na+ + CN- (0 H added, C≡N triple bond)
    for (const catalog of [undefined, MOLECULES]) {
      const naCn = saturateWithHydrogens(
        makeNodes(['Na', 'C', 'N']),
        makeEdges([[1, 2]]),
        0,
        idGen,
        catalog
      );
      expect(naCn.addedCount).toBe(0);
      expect(naCn.edges[0].order).toBe(3);
    }
    const singleCn = saturateWithHydrogens(makeNodes(['C', 'N']), makeEdges([[0, 1]]), -1, idGen);
    expect(singleCn.addedCount).toBe(0);
    expect(singleCn.edges[0].order).toBe(3);
  });

  it('regressions: HSO3- sulfur(IV) valence, multi-center oxyanions (C2O4^2-, Cr2O7^2-), and balanced Fe3+ splitting', () => {
    // 1. Na+ + HSO3- (charge=0) -> [1, -1], orders [1, 1, 1, 2]
    const hso3Nodes = makeNodes(['Na', 'S', 'O', 'O', 'O', 'H']);
    const hso3Edges = makeEdges([[1, 2], [1, 3], [1, 4], [4, 5]]);
    const hso3Comps = getConnectedComponents(hso3Nodes, hso3Edges);
    const hso3Charges = inferComponentCharges(hso3Comps, 0);
    expect(hso3Charges).toEqual([1, -1]);
    expect(hso3Charges.reduce((a, b) => a + b, 0)).toBe(0);
    expect(deduceBondOrders(hso3Nodes, hso3Edges, 0).map((e) => e.order).sort()).toEqual([1, 1, 1, 2]);

    // Also H2SO3 (charge=0) -> [1, 1, 1, 1, 2]
    const h2so3Nodes = makeNodes(['S', 'O', 'O', 'O', 'H', 'H']);
    const h2so3Edges = makeEdges([[0, 1], [0, 2], [0, 3], [2, 4], [3, 5]]);
    expect(deduceBondOrders(h2so3Nodes, h2so3Edges, 0).map((e) => e.order).sort()).toEqual([1, 1, 1, 1, 2]);

    // 2. 2 Na+ + C2O4^2- (charge=0) -> [1, 1, -2], orders [1, 1, 1, 2, 2]
    const oxNodes = makeNodes(['Na', 'Na', 'C', 'C', 'O', 'O', 'O', 'O']);
    const oxEdges = makeEdges([[2, 3], [2, 4], [2, 5], [3, 6], [3, 7]]);
    const oxCharges = inferComponentCharges(getConnectedComponents(oxNodes, oxEdges), 0);
    expect(oxCharges).toEqual([1, 1, -2]);
    expect(oxCharges.reduce((a, b) => a + b, 0)).toBe(0);
    expect(deduceBondOrders(oxNodes, oxEdges, 0).map((e) => e.order).sort()).toEqual([1, 1, 1, 2, 2]);

    // 3. 2 K+ + Cr2O7^2- (charge=0) -> [1, 1, -2], 4 Cr=O double bonds + 4 single bonds
    const crNodes = makeNodes(['K', 'K', 'Cr', 'Cr', 'O', 'O', 'O', 'O', 'O', 'O', 'O']);
    const crEdges = makeEdges([
      [2, 4], // bridging
      [3, 4], // bridging
      [2, 5], [2, 6], [2, 7],
      [3, 8], [3, 9], [3, 10],
    ]);
    const crCharges = inferComponentCharges(getConnectedComponents(crNodes, crEdges), 0);
    expect(crCharges).toEqual([1, 1, -2]);
    expect(crCharges.reduce((a, b) => a + b, 0)).toBe(0);
    expect(deduceBondOrders(crNodes, crEdges, 0).map((e) => e.order).sort()).toEqual([1, 1, 1, 1, 2, 2, 2, 2]);

    // 4. 2 Fe3+ + 3 SO4^2- (charge=0) -> [3, 3, -2, -2, -2]
    const feSo4Nodes = makeNodes([
      'Fe', 'Fe',
      'S', 'O', 'O', 'O', 'O',
      'S', 'O', 'O', 'O', 'O',
      'S', 'O', 'O', 'O', 'O',
    ]);
    const feSo4Edges = makeEdges([
      [2, 3], [2, 4], [2, 5], [2, 6],
      [7, 8], [7, 9], [7, 10], [7, 11],
      [12, 13], [12, 14], [12, 15], [12, 16],
    ]);
    const feCharges = inferComponentCharges(getConnectedComponents(feSo4Nodes, feSo4Edges), 0);
    expect(feCharges).toEqual([3, 3, -2, -2, -2]);
    expect(feCharges.reduce((a, b) => a + b, 0)).toBe(0);

    // 5. Fe3+ + 3 Cl- + H2O (charge=0) -> [3, -1, -1, -1, 0] (variable-valence metal before neutral H2O)
    const feCl3WaterNodes = makeNodes(['Fe', 'Cl', 'Cl', 'Cl', 'O', 'H', 'H']);
    const feCl3WaterEdges = makeEdges([[4, 5], [4, 6]]);
    const feCl3WaterCharges = inferComponentCharges(
      getConnectedComponents(feCl3WaterNodes, feCl3WaterEdges),
      0
    );
    expect(feCl3WaterCharges).toEqual([3, -1, -1, -1, 0]);
    expect(feCl3WaterCharges.reduce((a, b) => a + b, 0)).toBe(0);

    // 6. Cu+ + Cl- + H2O (charge=0) -> [1, -1, 0]
    const cuClWaterNodes = makeNodes(['Cu', 'Cl', 'O', 'H', 'H']);
    const cuClWaterEdges = makeEdges([[2, 3], [2, 4]]);
    expect(
      inferComponentCharges(getConnectedComponents(cuClWaterNodes, cuClWaterEdges), 0)
    ).toEqual([1, -1, 0]);
  });

  it('regressions: saturateComponentLayerB does not over-protonate already-saturated cations (NH4+, H3O+ + Cl-) without catalog', () => {
    let uid = 0;
    const idGen = () => `sat_cap_${uid++}`;

    // Already-saturated NH4+ (charge +1) without catalog -> 0 H added
    const nh4Nodes = makeNodes(['N', 'H', 'H', 'H', 'H']);
    const nh4Edges = makeEdges([[0, 1], [0, 2], [0, 3], [0, 4]]);
    const nh4Res = saturateWithHydrogens(nh4Nodes, nh4Edges, 1, idGen);
    expect(nh4Res.addedCount).toBe(0);
    expect(nh4Res.nodes.length).toBe(5);

    // Already-saturated H3O+ + Cl- (charge 0) without catalog -> 0 H added
    const h3oClNodes = makeNodes(['O', 'H', 'H', 'H', 'Cl']);
    const h3oClEdges = makeEdges([[0, 1], [0, 2], [0, 3]]);
    const h3oClRes = saturateWithHydrogens(h3oClNodes, h3oClEdges, 0, idGen);
    expect(h3oClRes.addedCount).toBe(0);
    expect(h3oClRes.nodes.length).toBe(5);
  });
});
