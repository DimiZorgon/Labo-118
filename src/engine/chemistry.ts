import { ATOM_BY_SYMBOL, ATOM_BY_Z } from '../data/atoms';
import type {
  DifficultyMode,
  GraphEdge,
  GraphNode,
  MoleculeDefinition,
  MoleculeGraphJSON,
} from '../types/chemistry';

export interface SimpleNode {
  id: string;
  atomicNumber: number;
  symbol: string;
}

export interface SimpleEdge {
  id: string;
  source: string;
  target: string;
  order: 1 | 2 | 3;
}

const DEFAULT_NEUTRAL_VALENCE: Record<number, number> = {
  1: 1, // H
  3: 1, // Li
  4: 2, // Be
  5: 3, // B
  6: 4, // C
  7: 3, // N
  8: 2, // O
  9: 1, // F
  11: 1, // Na
  12: 2, // Mg
  13: 3, // Al
  14: 4, // Si
  15: 3, // P (expands to 5 with O/F/Cl)
  16: 2, // S (expands to 4/6 with O/F)
  17: 1, // Cl (expands to 3/5/7 with O)
  19: 1, // K
  20: 2, // Ca
  22: 4, // Ti
  23: 5, // V
  24: 3, // Cr
  25: 4, // Mn
  26: 2, // Fe
  27: 2, // Co
  28: 2, // Ni
  29: 2, // Cu
  30: 2, // Zn
  33: 3, // As
  34: 2, // Se
  35: 1, // Br
  47: 1, // Ag
  50: 4, // Sn
  53: 1, // I
  56: 2, // Ba
  78: 4, // Pt (square planar complexes like cisplatin)
  79: 3, // Au
  80: 2, // Hg
  82: 2, // Pb
};

const SATURABLE_H_ELEMENTS = new Set([5, 6, 7, 8, 14, 15, 16, 9, 17, 35, 53]);
const METAL_CATIONS = new Set([3, 4, 11, 12, 13, 19, 20, 26, 27, 28, 29, 30, 37, 38, 47, 55, 56, 78, 79, 80]);

export function getDefaultValence(atomicNumber: number): number {
  if (atomicNumber in DEFAULT_NEUTRAL_VALENCE) {
    return DEFAULT_NEUTRAL_VALENCE[atomicNumber];
  }
  const atom = ATOM_BY_Z.get(atomicNumber);
  if (!atom) return 0;
  return atom.allowed_valences[0] ?? atom.max_valence;
}

export function getMaxBondCapacity(
  atomicNumber: number,
  mode: DifficultyMode,
  globalCharge = 0
): number {
  const atom = ATOM_BY_Z.get(atomicNumber);
  if (!atom || atom.is_noble_gas) return 0;

  let strictMax = atom.max_valence;
  // Positive ions allow oxonium (H3O+ -> O has 3 bonds)
  if (globalCharge > 0 && atomicNumber === 8) {
    strictMax = 3;
  }
  // Negative boron/aluminium complexes (BH4-, AlH4-)
  if (globalCharge < 0 && (atomicNumber === 5 || atomicNumber === 13)) {
    strictMax = 4;
  }

  if (mode === 'strict') {
    return strictMax;
  }
  // Simplified mode: H remains 1-valent, other non-noble elements allow +2 tolerance
  if (atomicNumber === 1) return 1;
  return Math.min(8, Math.max(strictMax + 2, 2));
}

export function canAcceptMoreBonds(
  nodeId: string,
  nodes: SimpleNode[],
  edges: SimpleEdge[],
  mode: DifficultyMode,
  globalCharge = 0
): boolean {
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) return false;
  const maxCap = getMaxBondCapacity(node.atomicNumber, mode, globalCharge);
  if (maxCap <= 0) return false;
  const degree = edges.reduce(
    (acc, e) => acc + (e.source === nodeId || e.target === nodeId ? 1 : 0),
    0
  );
  return degree < maxCap;
}

export function getRemainingBondPorts(
  nodeId: string,
  nodes: SimpleNode[],
  edges: SimpleEdge[],
  mode: DifficultyMode,
  globalCharge = 0
): number {
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) return 0;
  const maxCap = getMaxBondCapacity(node.atomicNumber, mode, globalCharge);
  const degree = edges.reduce(
    (acc, e) => acc + (e.source === nodeId || e.target === nodeId ? 1 : 0),
    0
  );
  return Math.max(0, maxCap - degree);
}

/**
 * Deduplicate edges and remove self-loops or dangling edges.
 */
export function sanitizeEdges<T extends { id: string; source: string; target: string }>(
  nodes: SimpleNode[],
  edges: T[]
): T[] {
  const validIds = new Set(nodes.map((n) => n.id));
  const seen = new Set<string>();
  const out: T[] = [];
  for (const e of edges) {
    if (e.source === e.target) continue;
    if (!validIds.has(e.source) || !validIds.has(e.target)) continue;
    const key = e.source < e.target ? `${e.source}|${e.target}` : `${e.target}|${e.source}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e);
  }
  return out;
}

/**
 * Checks whether the graph is non-empty and forms a single connected component.
 */
export function isConnectedGraph(nodes: SimpleNode[], edges: SimpleEdge[]): boolean {
  if (nodes.length === 0) return false;
  if (nodes.length === 1) return true;
  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n.id, []);
  for (const e of edges) {
    adj.get(e.source)?.push(e.target);
    adj.get(e.target)?.push(e.source);
  }
  const visited = new Set<string>();
  const stack = [nodes[0].id];
  visited.add(nodes[0].id);
  while (stack.length > 0) {
    const u = stack.pop()!;
    for (const v of adj.get(u) ?? []) {
      if (!visited.has(v)) {
        visited.add(v);
        stack.push(v);
      }
    }
  }
  return visited.size === nodes.length;
}

/**
 * Detects whether the undirected graph contains at least one cycle (ring).
 */
export function hasRing(nodes: SimpleNode[], edges: SimpleEdge[]): boolean {
  const clean = sanitizeEdges(nodes, edges);
  if (nodes.length < 3 || clean.length < 3) return false;
  // For a connected graph, cycles exist iff E >= V. For general graphs, count components: E > V - C.
  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n.id, []);
  for (const e of clean) {
    adj.get(e.source)!.push(e.target);
    adj.get(e.target)!.push(e.source);
  }
  const visited = new Set<string>();
  let components = 0;
  for (const n of nodes) {
    if (visited.has(n.id)) continue;
    components++;
    const queue = [n.id];
    visited.add(n.id);
    while (queue.length > 0) {
      const u = queue.shift()!;
      for (const v of adj.get(u)!) {
        if (!visited.has(v)) {
          visited.add(v);
          queue.push(v);
        }
      }
    }
  }
  return clean.length > nodes.length - components;
}

export function formatChargeSuffix(charge: number): string {
  if (charge === 0) return '';
  const abs = Math.abs(charge);
  const sign = charge > 0 ? '+' : '-';
  return abs === 1 ? sign : `${abs}${sign}`;
}

/**
 * Strict Hill system formula (always deterministic, ideal for isomer grouping & hashing).
 * With Carbon: C, then H, then remaining symbols alphabetically.
 * Without Carbon: all symbols alphabetically.
 */
export function computeHillFormula(nodes: SimpleNode[], charge = 0): string {
  if (nodes.length === 0) return '';
  const counts = new Map<string, number>();
  for (const n of nodes) {
    counts.set(n.symbol, (counts.get(n.symbol) ?? 0) + 1);
  }
  const symbols = Array.from(counts.keys());
  const ordered: string[] = [];
  if (counts.has('C')) {
    ordered.push('C');
    if (counts.has('H')) ordered.push('H');
    for (const s of symbols.sort()) {
      if (s !== 'C' && s !== 'H') ordered.push(s);
    }
  } else {
    ordered.push(...symbols.sort());
  }
  const body = ordered
    .map((sym) => {
      const c = counts.get(sym)!;
      return c === 1 ? sym : `${sym}${c}`;
    })
    .join('');
  return `${body}${formatChargeSuffix(charge)}`;
}

/**
 * Chemistry-friendly display formula (e.g., H2O, NH3, NaCl, NaHCO3, H2SO4, C2H6O).
 */
export function computeDisplayFormula(nodes: SimpleNode[], charge = 0): string {
  if (nodes.length === 0) return '';
  const counts = new Map<string, number>();
  for (const n of nodes) {
    counts.set(n.symbol, (counts.get(n.symbol) ?? 0) + 1);
  }
  const symbols = Array.from(counts.keys());
  const hasC = counts.has('C');
  const metals = symbols
    .filter((s) => {
      const a = ATOM_BY_SYMBOL.get(s);
      return a ? METAL_CATIONS.has(a.atomic_number) : false;
    })
    .sort();

  let ordered: string[];
  if (metals.length > 0) {
    const rest = symbols.filter((s) => !metals.includes(s));
    const nonO = rest.filter((s) => s !== 'O' && s !== 'H' && s !== 'C').sort();
    ordered = [...metals];
    if (rest.includes('H') && hasC) ordered.push('H');
    if (hasC) ordered.push('C');
    ordered.push(...nonO);
    if (rest.includes('O')) ordered.push('O');
    if (rest.includes('H') && !hasC) ordered.push('H');
  } else if (hasC) {
    ordered = ['C'];
    if (counts.has('H')) ordered.push('H');
    ordered.push(...symbols.filter((s) => s !== 'C' && s !== 'H').sort());
  } else if (symbols.length === 2 && counts.has('H') && counts.has('N')) {
    ordered = ['N', 'H'];
  } else if (symbols.length === 2 && counts.has('H') && counts.has('P')) {
    ordered = ['P', 'H'];
  } else if (symbols.length === 2 && counts.has('H') && counts.has('O') && charge < 0) {
    ordered = ['O', 'H'];
  } else if (counts.has('H') && counts.has('O') && symbols.length >= 3) {
    // Oxyacids like H2SO4, H3PO4, HNO3
    ordered = [
      'H',
      ...symbols.filter((s) => s !== 'H' && s !== 'O').sort(),
      'O',
    ];
  } else if (counts.has('H') && symbols.length === 2) {
    // H2O, HCl, HF, H2S, HBr, HI
    ordered = ['H', ...symbols.filter((s) => s !== 'H')];
  } else if (counts.has('O') && symbols.length === 2) {
    // SO2, SO3, NO2, SiO2, ClO-
    ordered = [...symbols.filter((s) => s !== 'O'), 'O'];
  } else {
    ordered = symbols.sort();
  }

  const body = ordered
    .map((sym) => {
      const c = counts.get(sym)!;
      return c === 1 ? sym : `${sym}${c}`;
    })
    .join('');
  return `${body}${formatChargeSuffix(charge)}`;
}

export function computeAtomComposition(nodes: SimpleNode[]): Record<number, number> {
  const comp: Record<number, number> = {};
  for (const n of nodes) {
    comp[n.atomicNumber] = (comp[n.atomicNumber] ?? 0) + 1;
  }
  return comp;
}

/**
 * Deterministic 64-bit FNV-1a double hash returning 16 lowercase hex chars.
 */
function fnv1a64Hex(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x050c5d1f;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch ^ ((i & 0xff) + 17);
    h2 = Math.imul(h2, 0x85ebca6b);
    h2 = (h2 << 13) | (h2 >>> 19);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${part1}${part2}`;
}

/**
 * Shortest cycle length passing through vertex `startIdx` (0 if acyclic).
 */
function shortestCycleThrough(startIdx: number, adj: number[][]): number {
  const n = adj.length;
  let best = Infinity;
  for (const firstNeighbor of adj[startIdx]) {
    // BFS from firstNeighbor to startIdx without using direct edge (startIdx, firstNeighbor)
    const dist = new Int16Array(n).fill(-1);
    const queue: number[] = [firstNeighbor];
    dist[firstNeighbor] = 1;
    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      if (dist[u] + 1 >= best) continue;
      for (const v of adj[u]) {
        if (u === firstNeighbor && v === startIdx) continue;
        if (v === startIdx) {
          best = Math.min(best, dist[u] + 1);
          continue;
        }
        if (dist[v] === -1) {
          dist[v] = dist[u] + 1;
          queue.push(v);
        }
      }
    }
  }
  return best === Infinity ? 0 : best;
}

/**
 * Distance spectrum signature for a vertex (strictly stronger invariant than 1-WL alone).
 */
function vertexDistanceSignature(
  startIdx: number,
  adj: number[][],
  labels: string[]
): string {
  const n = adj.length;
  const dist = new Int16Array(n).fill(-1);
  const queue: number[] = [startIdx];
  dist[startIdx] = 0;
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    for (const v of adj[u]) {
      if (dist[v] === -1) {
        dist[v] = dist[u] + 1;
        queue.push(v);
      }
    }
  }
  const entries: string[] = [];
  for (let i = 0; i < n; i++) {
    entries.push(`${dist[i]}:${labels[i]}`);
  }
  entries.sort();
  return fnv1a64Hex(entries.join(','));
}

function refineColors(initialColors: string[], adj: number[][], rounds: number): number[] {
  const n = adj.length;
  let colors = initialColors.slice();
  let prevUnique = 0;

  for (let r = 0; r < rounds; r++) {
    const nextRaw = new Array<string>(n);
    for (let u = 0; u < n; u++) {
      const neigh = adj[u].map((v) => colors[v]).sort();
      nextRaw[u] = `${colors[u]}|${neigh.join(',')}`;
    }
    const unique = Array.from(new Set(nextRaw)).sort();
    const map = new Map<string, number>();
    unique.forEach((sig, idx) => map.set(sig, idx));
    colors = nextRaw.map((sig) => String(map.get(sig)!));
    if (unique.length === prevUnique || unique.length === n) {
      break;
    }
    prevUnique = unique.length;
  }

  return colors.map((c) => Number(c));
}

function serializeOrder(order: number[], adj: number[][], symbols: string[]): string {
  const n = order.length;
  const rank = new Int32Array(n);
  for (let i = 0; i < n; i++) rank[order[i]] = i;

  const nodePart = order.map((u) => symbols[u]).join(',');
  const edges: string[] = [];
  for (let i = 0; i < n; i++) {
    const u = order[i];
    const neighRanks: number[] = [];
    for (const v of adj[u]) {
      const rv = rank[v];
      if (rv > i) neighRanks.push(rv);
    }
    neighRanks.sort((a, b) => a - b);
    for (const rv of neighRanks) {
      edges.push(`${i}-${rv}`);
    }
  }
  return `${nodePart};${edges.join(',')}`;
}

/**
 * Computes a permutation-invariant canonical graph hash encoding:
 * (Hill formula, total charge, exact undirected connectivity topology).
 *
 * Constitutional isomers ALWAYS produce distinct hashes.
 * Stereoisomers / conformers / resonance bond-order variants share the SAME hash
 * (per game specification: they unlock together automatically).
 */
export function computeCanonicalGraphHash(
  nodes: SimpleNode[],
  edges: SimpleEdge[],
  charge = 0
): string {
  if (nodes.length === 0) return 'EMPTY';
  const cleanEdges = sanitizeEdges(nodes, edges);
  const formula = computeHillFormula(nodes, charge);

  const n = nodes.length;
  const idToIdx = new Map<string, number>();
  nodes.forEach((node, i) => idToIdx.set(node.id, i));

  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const e of cleanEdges) {
    const u = idToIdx.get(e.source)!;
    const v = idToIdx.get(e.target)!;
    adj[u].push(v);
    adj[v].push(u);
  }

  const symbols = nodes.map((nd) => nd.symbol);
  const baseLabels = nodes.map((nd, i) => `${nd.symbol}:${adj[i].length}`);
  const initialColors = nodes.map((nd, i) => {
    const cyc = shortestCycleThrough(i, adj);
    const distSig = vertexDistanceSignature(i, adj, baseLabels);
    return `${nd.symbol}:${adj[i].length}:${cyc}:${distSig}`;
  });

  const refined = refineColors(initialColors, adj, Math.max(6, n));

  // Individualization-refinement canonical labeling (Nauty/McKay-inspired)
  // Twin leaves with identical parent & symbol never cause branching!
  let bestSerialization: string | null = null;
  let searchBudget = 256;

  function search(colorArr: number[]): void {
    if (searchBudget <= 0) return;

    // Group vertices by color
    const classes = new Map<number, number[]>();
    for (let i = 0; i < n; i++) {
      const c = colorArr[i];
      const bucket = classes.get(c);
      if (bucket) bucket.push(i);
      else classes.set(c, [i]);
    }

    const sortedColors = Array.from(classes.keys()).sort((a, b) => a - b);

    // Find first non-singleton color class
    let targetClass: number[] | null = null;
    for (const c of sortedColors) {
      const bucket = classes.get(c)!;
      if (bucket.length > 1) {
        // Check if all vertices in this class are structural twins (identical neighbor sets)
        const firstNeigh = adj[bucket[0]].slice().sort((a, b) => a - b).join(',');
        const allTwins = bucket.every(
          (v) => adj[v].slice().sort((a, b) => a - b).join(',') === firstNeigh
        );
        if (!allTwins) {
          targetClass = bucket;
          break;
        }
      }
    }

    if (!targetClass) {
      // Discrete (up to trivial twins): build deterministic order
      const order: number[] = [];
      for (const c of sortedColors) {
        order.push(...classes.get(c)!);
      }
      const ser = serializeOrder(order, adj, symbols);
      if (bestSerialization === null || ser < bestSerialization) {
        bestSerialization = ser;
      }
      searchBudget--;
      return;
    }

    // Deduplicate twins inside targetClass so we branch at most once per twin signature
    const seenTwinSig = new Set<string>();
    for (const v of targetClass) {
      if (searchBudget <= 0) break;
      const twinSig = adj[v].slice().sort((a, b) => a - b).join(',');
      if (seenTwinSig.has(twinSig)) continue;
      seenTwinSig.add(twinSig);

      const individualized = colorArr.map((c, idx) =>
        idx === v ? `${c}#INDIV` : String(c)
      );
      const nextColors = refineColors(individualized, adj, n);
      search(nextColors);
    }
  }

  search(refined);

  const canonicalKey = bestSerialization ?? serializeOrder([...Array(n).keys()], adj, symbols);
  const hashHex = fnv1a64Hex(`${formula}|${charge}|${canonicalKey}`);
  return `${formula}#${charge}:${hashHex}`;
}

/**
 * Automatic bond-order deduction (1, 2, or 3) from pure connectivity + total charge.
 * Handles organics, aromatics (Kekulé alternating double bonds), carbonyls, alkynes,
 * hypervalent oxyacids (H2SO4, H3PO4, SO2, SO3), CO, O2, N2, O3, and polyatomic ions
 * (SO4 2-, CO3 2-, NO3 -, OH-, NH4+, H3O+, ClO-, S2O3 2-).
 */
export function deduceBondOrders<T extends SimpleEdge>(
  nodes: SimpleNode[],
  edges: T[],
  charge = 0
): T[] {
  const cleanEdges = sanitizeEdges(nodes, edges);
  if (nodes.length <= 1 || cleanEdges.length === 0) {
    return cleanEdges.map((e) => ({ ...e, order: 1 as const }));
  }

  // Special classic diatomic triple-bonded species: CO (C≡O), CN- (C⁻≡N), NO+ (N≡O+)
  if (
    nodes.length === 2 &&
    cleanEdges.length === 1 &&
    ((charge === 0 && nodes.some((n) => n.atomicNumber === 6) && nodes.some((n) => n.atomicNumber === 8)) ||
      (charge === -1 && nodes.some((n) => n.atomicNumber === 6) && nodes.some((n) => n.atomicNumber === 7)) ||
      (charge === 1 && nodes.some((n) => n.atomicNumber === 7) && nodes.some((n) => n.atomicNumber === 8)))
  ) {
    return [{ ...cleanEdges[0], order: 3 as const }];
  }

  const n = nodes.length;
  const idToIdx = new Map<string, number>();
  nodes.forEach((nd, i) => idToIdx.set(nd.id, i));

  const adjEdges: number[][] = Array.from({ length: n }, () => []);
  const edgeEndpoints: [number, number][] = cleanEdges.map((e, ei) => {
    const u = idToIdx.get(e.source)!;
    const v = idToIdx.get(e.target)!;
    adjEdges[u].push(ei);
    adjEdges[v].push(ei);
    return [u, v];
  });

  const degrees = adjEdges.map((list) => list.length);

  // Determine target valence per node
  const targetValence = nodes.map((nd, i) => {
    const z = nd.atomicNumber;
    const deg = degrees[i];
    const neighbors = adjEdges[i].map((ei) => {
      const [u, v] = edgeEndpoints[ei];
      return nodes[u === i ? v : u];
    });
    const terminalOxygenCount = neighbors.filter((nb, k) => {
      const ei = adjEdges[i][k];
      const [u, v] = edgeEndpoints[ei];
      const other = u === i ? v : u;
      return nb.atomicNumber === 8 && degrees[other] === 1;
    }).length;

    // Hypervalent expansion for S, P, Cl, As, Se & high-oxidation metal oxo centers
    if (z === 16) {
      // S: H2S -> 2, SO2 & sulfite SO3 2- -> 4, SO3/H2SO4/SO4 2-/HSO4-/S2O3 2- -> 6
      const oxygenCount = neighbors.filter((nb) => nb.atomicNumber === 8).length;
      if (oxygenCount === 3 && deg === 3 && charge === -2) return 4;
      if (oxygenCount >= 3 || deg >= 4) return 6;
      if (oxygenCount === 2 || terminalOxygenCount >= 1) return 4;
      return Math.max(2, deg);
    }
    if (z === 15) {
      // P: PH3 -> 3, H3PO4 / PO4 3- / HPO4 2- / H2PO4- -> 5
      if (terminalOxygenCount >= 1 || deg >= 4) return 5;
      return Math.max(3, deg);
    }
    if (z === 17 || z === 35 || z === 53) {
      // Halogens with multiple oxygens (ClO2-, ClO3-, ClO4-)
      const oxygenCount = neighbors.filter((nb) => nb.atomicNumber === 8).length;
      if (oxygenCount >= 4) return 7;
      if (oxygenCount === 3) return 5;
      if (oxygenCount === 2) return 3;
      return Math.max(1, deg);
    }
    if (z === 22 || z === 82) {
      // TiO2, PbO2
      const oxygenCount = neighbors.filter((nb) => nb.atomicNumber === 8).length;
      if (oxygenCount >= 2) return 4;
    }
    if (z === 23) {
      // V2O5
      const oxygenCount = neighbors.filter((nb) => nb.atomicNumber === 8).length;
      if (oxygenCount >= 2) return 5;
    }
    if (z === 24) {
      // CrO3, CrO4 2-
      const oxygenCount = neighbors.filter((nb) => nb.atomicNumber === 8).length;
      if (oxygenCount >= 3) return 6;
    }
    if (z === 25) {
      // MnO4-, KMnO4 -> 7; MnO2 -> 4
      const oxygenCount = neighbors.filter((nb) => nb.atomicNumber === 8).length;
      if (oxygenCount >= 4) return 7;
      if (oxygenCount >= 2) return 4;
    }
    if (z === 7) {
      // Nitrite NO2- stays at 3 (O=N-O-), while NO2+ / NO3- / HNO3 / N2O / N3- / NH4+ expand to 4
      const terminalNCount = neighbors.filter((nb, k) => {
        const ei = adjEdges[i][k];
        const [u, v] = edgeEndpoints[ei];
        const other = u === i ? v : u;
        return nb.atomicNumber === 7 && degrees[other] === 1;
      }).length;
      if (deg === 2 && terminalOxygenCount === 2 && charge < 0) {
        return 3;
      }
      if (
        terminalOxygenCount >= 2 ||
        deg >= 4 ||
        (deg === 2 && terminalOxygenCount === 1 && terminalNCount >= 1) ||
        (deg === 2 && terminalNCount === 2)
      ) {
        return 4;
      }
      return 3;
    }
    if (z === 8 && deg === 2) {
      // Ozone O-O-O: central O bonded to two terminal O's -> formal +1 (valence 3)
      const terminalO = neighbors.filter((nb, k) => {
        const ei = adjEdges[i][k];
        const [u, v] = edgeEndpoints[ei];
        const other = u === i ? v : u;
        return nb.atomicNumber === 8 && degrees[other] === 1;
      }).length;
      if (terminalO === 2) return 3;
    }

    const base = getDefaultValence(z);
    if (deg > base) {
      const atom = ATOM_BY_Z.get(z);
      const fit = atom?.allowed_valences.find((v) => v >= deg);
      return fit ?? deg;
    }
    return base;
  });

  // Adjust target valences for zwitterionic neutral nitro (HNO3, NO2), N2O, and ozone (O3) groups:
  // When central N/O carries formal +1, one terminal O absorbs formal -1 (valence 2 -> 1)
  if (charge === 0) {
    for (let i = 0; i < n; i++) {
      const isZwitterN =
        nodes[i].atomicNumber === 7 &&
        targetValence[i] === 4 &&
        (degrees[i] === 3 || degrees[i] === 2);
      const isZwitterO =
        nodes[i].atomicNumber === 8 && targetValence[i] === 3 && degrees[i] === 2;
      if (isZwitterN || isZwitterO) {
        // Reduce one terminal oxygen neighbor's target valence from 2 to 1
        for (const ei of adjEdges[i]) {
          const [u, v] = edgeEndpoints[ei];
          const other = u === i ? v : u;
          if (nodes[other].atomicNumber === 8 && degrees[other] === 1 && targetValence[other] === 2) {
            targetValence[other] = 1;
            break;
          }
        }
      }
    }
  }

  // Distribute net ionic charge onto appropriate atoms
  if (charge < 0) {
    let remainingNeg = -charge;
    // Rank candidates for negative formal charge: terminal O > terminal S > terminal N > other O/N/C with deficit > 0
    const candidates = nodes
      .map((nd, i) => {
        const atom = ATOM_BY_Z.get(nd.atomicNumber);
        const en = atom?.electronegativity ?? 1.5;
        const isTerminal = degrees[i] === 1 ? 1 : 0;
        const hasDeficit = targetValence[i] - degrees[i] > 0 ? 1 : 0;
        // Prefer terminal O/S/N with deficit (e.g. O- in OH-, SO4 2-, CO3 2-, NO3-, ClO-)
        const score = hasDeficit * 100 + isTerminal * 20 + en * 10;
        return { i, score };
      })
      .sort((a, b) => b.score - a.score);

    for (const c of candidates) {
      if (remainingNeg <= 0) break;
      if (targetValence[c.i] > degrees[c.i]) {
        targetValence[c.i] -= 1;
        remainingNeg--;
      }
    }
    // Special cases for N-centered anions:
    // - NO3- (N is formal +1, so 2 O's are -1 to sum to net -1)
    // - N3- (central N is formal +1, so both terminal N's are -1: [N=N+=N]-)
    for (let i = 0; i < n; i++) {
      if (nodes[i].atomicNumber === 7 && targetValence[i] === 4 && degrees[i] === 3) {
        const terminalO = adjEdges[i]
          .map((ei) => (edgeEndpoints[ei][0] === i ? edgeEndpoints[ei][1] : edgeEndpoints[ei][0]))
          .filter((o) => nodes[o].atomicNumber === 8 && degrees[o] === 1 && targetValence[o] === 2);
        if (terminalO.length >= 2) {
          targetValence[terminalO[0]] = 1;
        }
      }
      if (charge === -1 && nodes[i].atomicNumber === 7 && targetValence[i] === 4 && degrees[i] === 2) {
        const terminalN = adjEdges[i]
          .map((ei) => (edgeEndpoints[ei][0] === i ? edgeEndpoints[ei][1] : edgeEndpoints[ei][0]))
          .filter((nb) => nodes[nb].atomicNumber === 7 && degrees[nb] === 1);
        if (terminalN.length === 2) {
          targetValence[terminalN[0]] = 2;
          targetValence[terminalN[1]] = 2;
        }
      }
    }
  } else if (charge > 0) {
    let remainingPos = charge;
    // Atoms whose degree already exceeds default neutral valence (NH4+, H3O+) absorb +1 first
    for (let i = 0; i < n && remainingPos > 0; i++) {
      const def = getDefaultValence(nodes[i].atomicNumber);
      if (degrees[i] > def) {
        targetValence[i] = Math.max(targetValence[i], degrees[i]);
        remainingPos--;
      }
    }
  }

  // Remaining valence deficit per node after assigning order 1 to all edges
  const deficits = nodes.map((_, i) => Math.max(0, targetValence[i] - degrees[i]));
  const orders: number[] = new Array(cleanEdges.length).fill(1);

  // Phase 1: Satisfy terminal atoms (degree 1) with deficit > 0 (e.g., =O, ≡N, =S)
  // Because a degree-1 atom only has ONE incident edge, that edge MUST absorb its deficit!
  for (let i = 0; i < n; i++) {
    if (degrees[i] === 1 && deficits[i] > 0) {
      const ei = adjEdges[i][0];
      const [u, v] = edgeEndpoints[ei];
      const other = u === i ? v : u;
      // Don't create double bonds to alkali/alkaline-earth/transition metals in ionic salts (Na-O, Ca-Cl)
      if (METAL_CATIONS.has(nodes[other].atomicNumber) || METAL_CATIONS.has(nodes[i].atomicNumber)) {
        continue;
      }
      const add = Math.min(deficits[i], deficits[other], 3 - orders[ei]);
      if (add > 0) {
        orders[ei] += add;
        deficits[i] -= add;
        deficits[other] -= add;
      }
    }
  }

  // Phase 2: Exact backtracking on remaining active edges (endpoints both have deficit > 0)
  // Guarantees perfect Kekulé alternation in benzene, purines (caffeine), aspirin, alkenes, alkynes!
  const activeEdges: number[] = [];
  for (let ei = 0; ei < cleanEdges.length; ei++) {
    const [u, v] = edgeEndpoints[ei];
    if (
      deficits[u] > 0 &&
      deficits[v] > 0 &&
      !METAL_CATIONS.has(nodes[u].atomicNumber) &&
      !METAL_CATIONS.has(nodes[v].atomicNumber)
    ) {
      activeEdges.push(ei);
    }
  }

  if (activeEdges.length > 0) {
    let bestResidual = deficits.reduce((a, b) => a + b, 0);
    let bestOrders = orders.slice();
    let steps = 0;
    const MAX_STEPS = 4000;

    function backtrack(idx: number, currentResidual: number): void {
      if (bestResidual === 0 || steps >= MAX_STEPS) return;
      steps++;
      if (idx === activeEdges.length) {
        if (currentResidual < bestResidual) {
          bestResidual = currentResidual;
          bestOrders = orders.slice();
        }
        return;
      }

      const ei = activeEdges[idx];
      const [u, v] = edgeEndpoints[ei];
      const maxAdd = Math.min(deficits[u], deficits[v], 3 - orders[ei]);

      // Try highest bond-order increment first (finds double/triple bonds rapidly)
      for (let add = maxAdd; add >= 0; add--) {
        if (add > 0) {
          orders[ei] += add;
          deficits[u] -= add;
          deficits[v] -= add;
        }
        backtrack(idx + 1, currentResidual - 2 * add);
        if (add > 0) {
          orders[ei] -= add;
          deficits[u] += add;
          deficits[v] += add;
        }
        if (bestResidual === 0 || steps >= MAX_STEPS) return;
      }
    }

    backtrack(0, bestResidual);
    for (let i = 0; i < cleanEdges.length; i++) {
      orders[i] = bestOrders[i];
    }
  }

  return cleanEdges.map((e, i) => ({
    ...e,
    order: (orders[i] === 3 ? 3 : orders[i] === 2 ? 2 : 1) as 1 | 2 | 3,
  }));
}

interface HeavySkeletonInfo {
  heavyNodes: SimpleNode[];
  heavyEdges: SimpleEdge[];
  heavyHash: string;
  targetHByHeavyIdx: number[];
  totalH: number;
}

const heavySkeletonCache = new WeakMap<MoleculeDefinition, HeavySkeletonInfo>();

function getMoleculeHeavySkeletonInfo(mol: MoleculeDefinition): HeavySkeletonInfo {
  const cached = heavySkeletonCache.get(mol);
  if (cached) return cached;

  const { nodes, edges } = parseRawMoleculeGraph(mol.graph_json, mol.charge);
  const heavyNodes = nodes.filter((n) => n.atomicNumber !== 1);
  const heavyIdToIdx = new Map<string, number>();
  heavyNodes.forEach((n, idx) => heavyIdToIdx.set(n.id, idx));

  const targetHByHeavyIdx = new Array<number>(heavyNodes.length).fill(0);
  const heavyEdges: SimpleEdge[] = [];

  for (const e of edges) {
    const uIdx = heavyIdToIdx.get(e.source);
    const vIdx = heavyIdToIdx.get(e.target);
    if (uIdx !== undefined && vIdx !== undefined) {
      heavyEdges.push(e);
    } else if (uIdx !== undefined) {
      targetHByHeavyIdx[uIdx]++;
    } else if (vIdx !== undefined) {
      targetHByHeavyIdx[vIdx]++;
    }
  }

  const heavyHash =
    heavyNodes.length > 0 ? computeCanonicalGraphHash(heavyNodes, heavyEdges, 0) : 'EMPTY';
  const totalH = targetHByHeavyIdx.reduce((a, b) => a + b, 0);

  const info: HeavySkeletonInfo = {
    heavyNodes,
    heavyEdges,
    heavyHash,
    targetHByHeavyIdx,
    totalH,
  };
  heavySkeletonCache.set(mol, info);
  return info;
}

function buildAdjIndices(nodes: SimpleNode[], edges: SimpleEdge[]): number[][] {
  const idToIdx = new Map<string, number>();
  nodes.forEach((n, i) => idToIdx.set(n.id, i));
  const adj: number[][] = Array.from({ length: nodes.length }, () => []);
  for (const e of edges) {
    const u = idToIdx.get(e.source);
    const v = idToIdx.get(e.target);
    if (u !== undefined && v !== undefined) {
      adj[u].push(v);
      adj[v].push(u);
    }
  }
  return adj;
}

/**
 * Exact subgraph/isomorphism mapping from workbench heavy nodes `G_w` to catalog heavy nodes `G_m`,
 * ensuring every workbench node maps to a catalog node of same element & heavy degree, preserving all edges,
 * and satisfying `targetH(mapped) >= currentH(w)`.
 */
function findHeavyIsomorphismWithHConstraint(
  wNodes: SimpleNode[],
  wEdges: SimpleEdge[],
  wCurrentH: number[],
  mInfo: HeavySkeletonInfo
): number[] | null {
  const n = wNodes.length;
  if (n !== mInfo.heavyNodes.length) return null;

  const wAdj = buildAdjIndices(wNodes, wEdges);
  const mAdj = buildAdjIndices(mInfo.heavyNodes, mInfo.heavyEdges);
  const mAdjSets = mAdj.map((list) => new Set(list));

  // Order workbench vertices by rarest atomicNumber & highest degree for instant pruning
  const order = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => wAdj[b].length - wAdj[a].length || wNodes[b].atomicNumber - wNodes[a].atomicNumber
  );

  const mapping = new Int32Array(n).fill(-1);
  const usedM = new Uint8Array(n);

  function backtrack(pos: number): boolean {
    if (pos === n) return true;
    const wi = order[pos];
    const wAtom = wNodes[wi].atomicNumber;
    const wDeg = wAdj[wi].length;
    const wH = wCurrentH[wi];

    for (let mi = 0; mi < n; mi++) {
      if (usedM[mi]) continue;
      if (mInfo.heavyNodes[mi].atomicNumber !== wAtom) continue;
      if (mAdj[mi].length !== wDeg) continue;
      if (mInfo.targetHByHeavyIdx[mi] < wH) continue;

      let edgesOk = true;
      for (const wNeigh of wAdj[wi]) {
        const mappedNeigh = mapping[wNeigh];
        if (mappedNeigh !== -1 && !mAdjSets[mi].has(mappedNeigh)) {
          edgesOk = false;
          break;
        }
      }
      if (!edgesOk) continue;

      mapping[wi] = mi;
      usedM[mi] = 1;
      if (backtrack(pos + 1)) return true;
      mapping[wi] = -1;
      usedM[mi] = 0;
    }
    return false;
  }

  return backtrack(0) ? Array.from(mapping) : null;
}

/**
 * Helper to saturate open valences with Hydrogens ("Compléter les H").
 * Layer A: If `catalog` is provided, matches the workbench's heavy-atom skeleton against known molecules
 * (stepping cleanly through unsaturated -> saturated forms like Benzene -> Cyclohexane, Acetylene -> Ethylene -> Ethane,
 * and handling complex pharmaceuticals like Paracetamol/Aspirin/Caffeine accurately without corrupting finished ions/oxides).
 * Layer B: Upgraded pure chemical fallback handling carbonyls (=O), carboxyls, amides, oxyacids, and coordinate amines.
 */
export function saturateWithHydrogens(
  nodes: GraphNode[],
  edges: GraphEdge[],
  charge = 0,
  idFactory: () => string,
  catalog?: MoleculeDefinition[]
): { nodes: GraphNode[]; edges: GraphEdge[]; addedCount: number; hasMoreHydrogenation?: boolean } {
  if (nodes.length === 0) return { nodes, edges, addedCount: 0, hasMoreHydrogenation: false };

  const cleanEdges = sanitizeEdges(nodes, edges);
  const extraH = new Map<string, number>();
  let hasMoreHydrogenation = false;

  // --- Layer A: Catalog-aware heavy-skeleton matching ---
  if (catalog && catalog.length > 0) {
    const heavyNodes = nodes.filter((n) => n.atomicNumber !== 1);
    if (heavyNodes.length > 0) {
      const heavyIdToIdx = new Map<string, number>();
      heavyNodes.forEach((n, i) => heavyIdToIdx.set(n.id, i));

      const heavyEdges: SimpleEdge[] = [];
      const wCurrentH = new Array<number>(heavyNodes.length).fill(0);
      for (const e of cleanEdges) {
        const uIdx = heavyIdToIdx.get(e.source);
        const vIdx = heavyIdToIdx.get(e.target);
        if (uIdx !== undefined && vIdx !== undefined) {
          heavyEdges.push(e);
        } else if (uIdx !== undefined) {
          wCurrentH[uIdx]++;
        } else if (vIdx !== undefined) {
          wCurrentH[vIdx]++;
        }
      }

      const currentTotalH = wCurrentH.reduce((a, b) => a + b, 0);
      const wHeavyHash = computeCanonicalGraphHash(heavyNodes, heavyEdges, 0);

      const candidates: { mol: MoleculeDefinition; info: HeavySkeletonInfo; mapping: number[] }[] = [];
      for (const mol of catalog) {
        if (mol.charge !== charge) continue;
        const info = getMoleculeHeavySkeletonInfo(mol);
        if (info.heavyHash !== wHeavyHash) continue;
        if (info.totalH <= currentTotalH) continue;
        const mapping = findHeavyIsomorphismWithHConstraint(heavyNodes, heavyEdges, wCurrentH, info);
        if (mapping) {
          candidates.push({ mol, info, mapping });
        }
      }

      if (candidates.length > 0) {
        candidates.sort((a, b) => a.info.totalH - b.info.totalH);
        const chosen = candidates[0];
        for (let wi = 0; wi < heavyNodes.length; wi++) {
          const mi = chosen.mapping[wi];
          const add = chosen.info.targetHByHeavyIdx[mi] - wCurrentH[wi];
          if (add > 0) extraH.set(heavyNodes[wi].id, add);
        }
        hasMoreHydrogenation = candidates.length > 1;
      } else {
        // If current full graph already equals an exact catalog molecule (e.g. SO4 2-, CO2, MnO4-), do not corrupt it
        const fullHash = computeCanonicalGraphHash(nodes, cleanEdges, charge);
        if (catalog.some((m) => m.canonical_graph_hash === fullHash)) {
          return { nodes, edges: cleanEdges, addedCount: 0, hasMoreHydrogenation: false };
        }
      }
    }
  }

  // --- Layer B: Pure chemical fallback (when catalog is omitted or skeleton is freeform) ---
  if (extraH.size === 0) {
    const degreeMap = new Map<string, number>();
    const adjMap = new Map<string, string[]>();
    for (const n of nodes) {
      degreeMap.set(n.id, 0);
      adjMap.set(n.id, []);
    }
    for (const e of cleanEdges) {
      degreeMap.set(e.source, (degreeMap.get(e.source) ?? 0) + 1);
      degreeMap.set(e.target, (degreeMap.get(e.target) ?? 0) + 1);
      adjMap.get(e.source)!.push(e.target);
      adjMap.get(e.target)!.push(e.source);
    }

    const nodeById = new Map(nodes.map((n) => [n.id, n]));
    const reservedDoubleO = new Set<string>();
    const doubleBondValencePenalty = new Map<string, number>();

    const addPenalty = (id: string, amt: number) => {
      doubleBondValencePenalty.set(id, (doubleBondValencePenalty.get(id) ?? 0) + amt);
    };

    // Detect terminal =O centers (carboxyls, esters, amides, oxyacids, oxoanions, metal oxo complexes)
    for (const p of nodes) {
      const neighIds = adjMap.get(p.id) ?? [];
      const termOs = neighIds.filter((nid) => {
        const nb = nodeById.get(nid);
        return nb?.atomicNumber === 8 && (degreeMap.get(nid) ?? 0) === 1;
      });
      if (termOs.length === 0) continue;

      const z = p.atomicNumber;
      const hasHeavyN = neighIds.some((nid) => nodeById.get(nid)?.atomicNumber === 7);
      const totalO = neighIds.filter((nid) => nodeById.get(nid)?.atomicNumber === 8).length;

      let reserveCount = 0;
      if (z === 6 && (totalO >= 2 || hasHeavyN)) {
        reserveCount = 1;
      } else if (z === 16 && termOs.length >= 2) {
        reserveCount = Math.min(2, termOs.length);
      } else if (z === 15 && termOs.length >= 1) {
        reserveCount = 1;
      } else if (z === 7 && termOs.length >= 2) {
        reserveCount = Math.min(2, termOs.length);
      } else if ((z === 17 || z === 35 || z === 53) && termOs.length >= 2) {
        reserveCount = termOs.length - 1;
      } else if (z === 22 || z === 23 || z === 24 || z === 25) {
        reserveCount = termOs.length;
      }

      for (let k = 0; k < reserveCount; k++) {
        reservedDoubleO.add(termOs[k]);
        addPenalty(p.id, 1); // consumes 1 extra valence on center for the double bond
      }
    }

    for (const n of nodes) {
      if (!SATURABLE_H_ELEMENTS.has(n.atomicNumber)) continue;
      if (reservedDoubleO.has(n.id)) continue;

      const neighIds = adjMap.get(n.id) ?? [];
      const deg = degreeMap.get(n.id) ?? 0;

      let defVal = getDefaultValence(n.atomicNumber);
      // Coordinate amine ligand bonded to Pt / transition metal (e.g. Cisplatin Pt-N -> Pt-NH3)
      if (
        n.atomicNumber === 7 &&
        deg === 1 &&
        neighIds.some((nid) => {
          const nb = nodeById.get(nid);
          return nb ? METAL_CATIONS.has(nb.atomicNumber) : false;
        })
      ) {
        defVal = 4;
      }

      const penalty = doubleBondValencePenalty.get(n.id) ?? 0;
      const missing = Math.max(0, defVal - deg - penalty);
      if (missing > 0) extraH.set(n.id, missing);
    }

    // Adjust for global charge: negative charge prefers most electronegative atoms (O, S, N, halogens) first
    if (charge < 0) {
      let rem = -charge;
      const negOrder = nodes
        .slice()
        .sort(
          (a, b) =>
            (ATOM_BY_Z.get(b.atomicNumber)?.electronegativity ?? 0) -
            (ATOM_BY_Z.get(a.atomicNumber)?.electronegativity ?? 0)
        );
      for (const n of negOrder) {
        if (rem <= 0) break;
        const cur = extraH.get(n.id) ?? 0;
        if (cur > 0) {
          extraH.set(n.id, cur - 1);
          rem--;
        }
      }
    } else if (charge > 0) {
      let rem = charge;
      for (const n of nodes) {
        if (rem <= 0) break;
        if (n.atomicNumber === 7 || n.atomicNumber === 8 || n.atomicNumber === 15) {
          extraH.set(n.id, (extraH.get(n.id) ?? 0) + 1);
          rem--;
        }
      }
    }
  }

  const nextNodes = nodes.slice();
  const nextEdges = cleanEdges.slice();
  let addedCount = 0;

  for (const parent of nodes) {
    const count = extraH.get(parent.id) ?? 0;
    for (let k = 0; k < count; k++) {
      const hId = idFactory();
      const angle = (k / Math.max(1, count)) * Math.PI * 2 + (parent.atomicNumber % 5) * 0.17;
      const elev = (k % 2 === 0 ? 1 : -1) * 0.5;
      const hNode: GraphNode = {
        id: hId,
        atomicNumber: 1,
        symbol: 'H',
        position: [
          parent.position[0] + Math.cos(angle) * 1.15,
          parent.position[1] + elev,
          parent.position[2] + Math.sin(angle) * 1.15,
        ],
      };
      nextNodes.push(hNode);
      nextEdges.push({
        id: `e-${parent.id}-${hId}`,
        source: parent.id,
        target: hId,
        order: 1,
      });
      addedCount++;
    }
  }

  return {
    nodes: nextNodes,
    edges: deduceBondOrders(nextNodes, nextEdges, charge),
    addedCount,
    hasMoreHydrogenation,
  };
}

/**
 * Converts a MoleculeGraphJSON from seed/DB into SimpleNode[] and SimpleEdge[].
 */
export function parseRawMoleculeGraph(
  graph: MoleculeGraphJSON,
  charge = 0
): { nodes: SimpleNode[]; edges: SimpleEdge[] } {
  const nodes: SimpleNode[] = graph.nodes.map((n) => {
    const atom = ATOM_BY_SYMBOL.get(n.symbol);
    if (!atom) {
      throw new Error(`Symbole atomique inconnu dans le graphe : ${n.symbol}`);
    }
    return {
      id: n.id,
      atomicNumber: atom.atomic_number,
      symbol: atom.symbol,
    };
  });

  const rawEdges: SimpleEdge[] = graph.edges.map((e, i) => ({
    id: `e${i}`,
    source: e.source,
    target: e.target,
    order: e.order ?? 1,
  }));

  const edges = deduceBondOrders(nodes, rawEdges, charge);
  return { nodes, edges };
}
