import { describe, expect, it } from 'vitest';
import { ATOMS } from '../../data/atoms';
import { MOLECULES, MOLECULE_BY_HASH, MOLECULE_BY_ID } from '../../data/molecules';
import {
  canAcceptMoreBonds,
  computeCanonicalGraphHash,
  computeDisplayFormula,
  computeHillFormula,
  deduceBondOrders,
  getMaxBondCapacity,
  hasRing,
  isConnectedGraph,
  parseRawMoleculeGraph,
  saturateWithHydrogens,
} from '../chemistry';
import { getContrastTextColor } from '../../utils/colorContrast';
import { splitFormulaAndCharge } from '../../utils/formatFormula';
import type { GraphEdge, GraphNode } from '../../types/chemistry';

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
      expect(a.max_valence, `Inconsistent max_valence on ${a.symbol}`).toBeGreaterThanOrEqual(
        maxAllowed
      );
    }
  });

  it('all seed molecules have unique slugs, unique canonical hashes, connected graphs, and are buildable in Strict mode', () => {
    expect(MOLECULES.length).toBeGreaterThanOrEqual(75);
    const slugs = new Set<string>();
    const hashes = new Set<string>();

    for (const m of MOLECULES) {
      expect(slugs.has(m.slug), `Duplicate slug: ${m.slug}`).toBe(false);
      expect(hashes.has(m.canonical_graph_hash), `Duplicate hash for ${m.slug}`).toBe(false);
      slugs.add(m.slug);
      hashes.add(m.canonical_graph_hash);

      const { nodes, edges } = parseRawMoleculeGraph(m.graph_json, m.charge);
      expect(isConnectedGraph(nodes, edges), `Disconnected molecule: ${m.slug}`).toBe(true);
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
        ).toBeLessThanOrEqual(getMaxBondCapacity(n.atomicNumber, 'strict', m.charge));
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

  it('catalog-aware saturateWithHydrogens handles Benzene -> Cyclohexane, alkynes -> alkanes, Paracetamol, Cisplatin, and preserves finished ions', () => {
    let uid = 0;
    const idGen = () => `cat_h_${uid++}`;

    // 1. C6 ring -> click 1 = Benzene (6H)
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
