import { ATOM_BY_Z, NOBLE_GAS_BY_PERIOD } from '../data/atoms';
import { MOLECULES, MOLECULE_BY_ID } from '../data/molecules';
import type { LocaleCode } from '../i18n';
import { parseRawMoleculeGraph, type SimpleEdge, type SimpleNode } from './chemistry';
import type {
  AchievementDefinition,
  HintLevelInfo,
  MissionDefinition,
  MoleculeDefinition,
} from '../types/chemistry';

export interface PlayerProgressSnapshot {
  unlockedAtoms: Set<number>;
  discoveredMolecules: Set<string>;
  currentPeriod: number;
  dailyCompletionsCount: number;
  quizCompletionsCount?: number;
}

export interface MissionProgressResult {
  progress: number;
  target: number;
  isComplete: boolean;
  secondaryProgress?: number;
  secondaryTarget?: number;
}

/**
 * Counts how many constitutional isomer families have >= 2 discovered isomers.
 */
export function countDiscoveredIsomerPairs(
  discoveredMolecules: Set<string>,
  catalog: MoleculeDefinition[] = MOLECULES
): number {
  const byGroup = new Map<string, number>();
  for (const mol of catalog) {
    if (!mol.isomer_group_key) continue;
    if (!discoveredMolecules.has(mol.id)) continue;
    byGroup.set(mol.isomer_group_key, (byGroup.get(mol.isomer_group_key) ?? 0) + 1);
  }
  let pairs = 0;
  for (const count of byGroup.values()) {
    if (count >= 2) pairs++;
  }
  return pairs;
}

export function evaluateMissionProgress(
  mission: MissionDefinition,
  snapshot: PlayerProgressSnapshot,
  catalog: MoleculeDefinition[] = MOLECULES
): MissionProgressResult {
  const p = mission.params_json;
  switch (mission.mission_type) {
    case 'specific_molecule': {
      const slug = p.moleculeSlug ?? '';
      const has = snapshot.discoveredMolecules.has(slug) ? 1 : 0;
      return { progress: has, target: 1, isComplete: has >= 1 };
    }
    case 'molecule_slugs': {
      const slugs = p.moleculeSlugs ?? [];
      const target = p.targetCount ?? slugs.length;
      const progress = slugs.filter((slug) => snapshot.discoveredMolecules.has(slug)).length;
      return { progress, target, isComplete: progress >= target };
    }
    case 'pharma_count': {
      const target = p.targetCount ?? 1;
      const progress = catalog.filter((molecule) =>
        snapshot.discoveredMolecules.has(molecule.id) &&
        Boolean(molecule.academic_info_json.pharma_note)
      ).length;
      return { progress, target, isComplete: progress >= target };
    }
    case 'solution_count': {
      const target = p.targetCount ?? 1;
      const progress = catalog.filter((molecule) =>
        snapshot.discoveredMolecules.has(molecule.id) && molecule.is_solution
      ).length;
      return { progress, target, isComplete: progress >= target };
    }
    case 'atom_count_min': {
      const target = p.targetCount ?? 1;
      const minimum = p.minimumAtomCount ?? 50;
      const progress = catalog.filter((molecule) =>
        snapshot.discoveredMolecules.has(molecule.id) && molecule.atom_count >= minimum
      ).length;
      return { progress, target, isComplete: progress >= target };
    }
    case 'total_molecules': {
      const target = p.targetCount ?? 1;
      const progress = snapshot.discoveredMolecules.size;
      return { progress, target, isComplete: progress >= target };
    }
    case 'discover_with_atom': {
      const z = p.atomicNumber ?? 1;
      const target = p.targetCount ?? 1;
      let count = 0;
      for (const mol of catalog) {
        if (snapshot.discoveredMolecules.has(mol.id) && (mol.atom_composition[z] ?? 0) > 0) {
          count++;
        }
      }
      return { progress: count, target, isComplete: count >= target };
    }
    case 'discover_ion': {
      const target = p.targetCount ?? 1;
      let count = 0;
      for (const mol of catalog) {
        if (snapshot.discoveredMolecules.has(mol.id) && mol.is_ion) {
          count++;
        }
      }
      return { progress: count, target, isComplete: count >= target };
    }
    case 'discover_ring': {
      const target = p.targetCount ?? 1;
      let count = 0;
      for (const mol of catalog) {
        if (snapshot.discoveredMolecules.has(mol.id) && mol.has_ring) {
          count++;
        }
      }
      return { progress: count, target, isComplete: count >= target };
    }
    case 'discover_isomer': {
      const target = p.targetCount ?? 1;
      const pairs = countDiscoveredIsomerPairs(snapshot.discoveredMolecules, catalog);
      return { progress: pairs, target, isComplete: pairs >= target };
    }
    case 'daily_streak': {
      const target = p.targetCount ?? 1;
      const progress = snapshot.dailyCompletionsCount;
      return { progress, target, isComplete: progress >= target };
    }
    case 'quiz_3d': {
      const target = p.targetCount ?? 1;
      const progress = snapshot.quizCompletionsCount ?? 0;
      return { progress, target, isComplete: progress >= target };
    }
    case 'period_elements_count': {
      const target = p.targetCount ?? 1;
      const periodFilter = p.period ?? 0;
      const secondaryTarget = p.minimumMoleculeCount ?? 0;
      let count = 0;
      for (const z of snapshot.unlockedAtoms) {
        if (periodFilter === 0) {
          count++;
        } else if (ATOM_BY_Z.get(z)?.period === periodFilter) {
          count++;
        }
      }
      return {
        progress: count,
        target,
        isComplete: count >= target && snapshot.discoveredMolecules.size >= secondaryTarget,
        ...(secondaryTarget > 0
          ? {
              secondaryProgress: snapshot.discoveredMolecules.size,
              secondaryTarget,
            }
          : {}),
      };
    }
    default:
      return { progress: 0, target: 1, isComplete: false };
  }
}

export function evaluateAchievementProgress(
  achievement: AchievementDefinition,
  snapshot: PlayerProgressSnapshot,
  catalog: MoleculeDefinition[] = MOLECULES
): MissionProgressResult {
  const condition = achievement.condition_json;
  const target = Math.max(1, condition.target);
  let progress = 0;

  switch (condition.kind) {
    case 'noble_badge':
      progress =
        condition.atomicNumber !== undefined && snapshot.unlockedAtoms.has(condition.atomicNumber)
          ? 1
          : 0;
      break;
    case 'specific_any':
      progress = (condition.moleculeSlugs ?? []).filter((slug) =>
        snapshot.discoveredMolecules.has(slug)
      ).length;
      break;
    case 'molecules_with_atom': {
      const atomicNumber = condition.atomicNumber ?? 6;
      progress = catalog.filter(
        (molecule) =>
          snapshot.discoveredMolecules.has(molecule.id) &&
          (molecule.atom_composition[atomicNumber] ?? 0) > 0
      ).length;
      break;
    }
    case 'isomer_pairs':
      progress = countDiscoveredIsomerPairs(snapshot.discoveredMolecules, catalog);
      break;
    case 'ions_count':
      progress = catalog.filter(
        (molecule) => snapshot.discoveredMolecules.has(molecule.id) && molecule.is_ion
      ).length;
      break;
    case 'rings_count':
      progress = catalog.filter(
        (molecule) => snapshot.discoveredMolecules.has(molecule.id) && molecule.has_ring
      ).length;
      break;
    case 'daily_count':
      progress = snapshot.dailyCompletionsCount;
      break;
    case 'total_atoms':
      progress = snapshot.unlockedAtoms.size;
      break;
    case 'total_molecules':
      progress = snapshot.discoveredMolecules.size;
      break;
    case 'pharma_count':
      progress = catalog.filter(
        (molecule) =>
          snapshot.discoveredMolecules.has(molecule.id) &&
          Boolean(molecule.academic_info_json.pharma_note)
      ).length;
      break;
    case 'solution_count':
      progress = catalog.filter(
        (molecule) =>
          snapshot.discoveredMolecules.has(molecule.id) && molecule.is_solution
      ).length;
      break;
    case 'atom_count_min': {
      const minimum = condition.minimumAtomCount ?? 50;
      progress = catalog.filter(
        (molecule) =>
          snapshot.discoveredMolecules.has(molecule.id) && molecule.atom_count >= minimum
      ).length;
      break;
    }
    case 'elements_with_discovery': {
      const covered = new Set<number>();
      for (const molecule of catalog) {
        if (!snapshot.discoveredMolecules.has(molecule.id)) continue;
        for (const zStr of Object.keys(molecule.atom_composition)) {
          covered.add(Number(zStr));
        }
      }
      progress = covered.size;
      break;
    }
    default: {
      const exhaustiveCheck: never = condition.kind;
      throw new Error(`Unsupported achievement condition: ${exhaustiveCheck}`);
    }
  }

  return { progress, target, isComplete: progress >= target };
}

export function evaluateAchievement(
  achievement: AchievementDefinition,
  snapshot: PlayerProgressSnapshot,
  catalog: MoleculeDefinition[] = MOLECULES
): boolean {
  return evaluateAchievementProgress(achievement, snapshot, catalog).isComplete;
}

/**
 * Checks whether a molecule can currently be built with the player's unlocked atoms and period (ions need Period 3+).
 */
export function isMoleculeCraftable(
  mol: MoleculeDefinition,
  unlockedAtoms: Set<number>,
  currentPeriod: number
): boolean {
  if (mol.is_ion && currentPeriod < 3) return false;
  for (const zStr of Object.keys(mol.atom_composition)) {
    if (!unlockedAtoms.has(Number(zStr))) return false;
  }
  return true;
}

/**
 * Computes current highest unlocked period (1..7) from unlocked noble gases.
 */
export function computeCurrentPeriod(unlockedAtoms: Set<number>): number {
  let period = 1;
  for (let p = 1; p <= 6; p++) {
    if (unlockedAtoms.has(NOBLE_GAS_BY_PERIOD[p])) {
      period = p + 1;
    }
  }
  return period;
}

/**
 * Deterministic Daily Molecule selector based on YYYY-MM-DD date string.
 * Picks from accessible, iconic P2-P3+ molecules (always craftable once Period 2 is finished,
 * or filtered to player's craftable pool if desired).
 */
export function getDailyMoleculeForDate(
  dateIso: string,
  catalog: MoleculeDefinition[] = MOLECULES
): MoleculeDefinition {
  // Iconic pool craftable with Period 2 + Period 3 core elements (or Period 2 alone so any P3 player can solve it!)
  const pool = catalog.filter(
    (m) =>
      m.slug !== 'h2' &&
      !m.is_ion &&
      m.min_period_required <= 2 &&
      m.atom_count <= 45
  );
  const safePool = pool.length > 0 ? pool : catalog;

  const idx = getDateSeededIndex(dateIso, safePool.length);
  return safePool[idx];
}

function getDateSeededIndex(dateIso: string, poolLength: number): number {
  let hash = 2166136261;
  for (let i = 0; i < dateIso.length; i++) {
    hash ^= dateIso.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % poolLength;
}

export function getQuiz3DPool(
  catalog: MoleculeDefinition[] = MOLECULES,
  unlockedAtoms?: number[],
  currentPeriod?: number
): MoleculeDefinition[] {
  const basePool = catalog.filter(
    (m) => m.slug !== 'h2' && !m.is_ion && !m.is_solution && m.atom_count <= 24
  );
  const safeBase = basePool.length > 0 ? basePool : catalog.filter((m) => m.slug !== 'h2');
  if (!unlockedAtoms || unlockedAtoms.length === 0) {
    return safeBase;
  }
  const unlockedSet = new Set(unlockedAtoms);
  const effectivePeriod = currentPeriod ?? computeCurrentPeriod(unlockedSet);
  const craftable = safeBase.filter((m) => isMoleculeCraftable(m, unlockedSet, effectivePeriod));
  return craftable.length > 0 ? craftable : safeBase;
}

export function getQuizMoleculeForDate(
  dateIso: string,
  unlockedAtoms: Set<number> = new Set([1]),
  catalog: MoleculeDefinition[] = MOLECULES
): MoleculeDefinition {
  const currentPeriod = computeCurrentPeriod(unlockedAtoms);
  const pool = catalog.filter(
    (m) =>
      !m.is_ion &&
      !m.is_solution &&
      m.atom_count <= 24 &&
      isMoleculeCraftable(m, unlockedAtoms, currentPeriod)
  );
  if (pool.length === 0) {
    throw new Error('Quiz 3D requires at least one non-ionic molecule with 24 atoms or fewer.');
  }

  return pool[getDateSeededIndex(dateIso, pool.length)];
}

export function normalizeQuizAnswer(value: string): string {
  const subscripts: Record<string, string> = {
    '₀': '0',
    '₁': '1',
    '₂': '2',
    '₃': '3',
    '₄': '4',
    '₅': '5',
    '₆': '6',
    '₇': '7',
    '₈': '8',
    '₉': '9',
    '⁰': '0',
    '¹': '1',
    '²': '2',
    '³': '3',
    '⁴': '4',
    '⁵': '5',
    '⁶': '6',
    '⁷': '7',
    '⁸': '8',
    '⁹': '9',
  };
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[₀-₉⁰-⁹]/g, (digit) => subscripts[digit])
    .replace(/[−⁻]/g, '-')
    .replace(/[⁺]/g, '+')
    .toLowerCase()
    .replace(/([a-z0-9])-(?=[a-z0-9])/g, '$1')
    .replace(/[^a-z0-9+-]/g, '');
}

export function isQuiz3DAnswerMatch(molecule: MoleculeDefinition, userInput: string): boolean {
  const normalized = normalizeQuizAnswer(userInput);
  if (normalized.length < 2 || !/[a-z0-9]/.test(normalized)) return false;

  const candidates = [
    molecule.name_fr,
    molecule.name_en,
    molecule.academic_info_json?.iupac_name,
    molecule.formula,
  ].filter((c): c is string => Boolean(c));

  return candidates.some((candidate) => normalizeQuizAnswer(candidate) === normalized);
}

export function isQuizAnswerCorrect(answer: string, molecule: MoleculeDefinition): boolean {
  return isQuiz3DAnswerMatch(molecule, answer);
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function shiftIsoDate(dateIso: string, deltaDays: number): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/**
 * Computes the true consecutive-day Daily Molecule streak ending on `todayIso`
 * (or on yesterday if today's challenge hasn't been completed yet).
 * Skipped calendar days reset the streak cleanly.
 */
export function computeDailyStreak(
  completedDates: string[],
  todayIso: string = getTodayIsoDate()
): number {
  if (completedDates.length === 0) return 0;
  const dateSet = new Set(completedDates);
  let cursor = dateSet.has(todayIso) ? todayIso : shiftIsoDate(todayIso, -1);
  if (!dateSet.has(cursor)) return 0;

  let streak = 0;
  while (dateSet.has(cursor)) {
    streak++;
    cursor = shiftIsoDate(cursor, -1);
  }
  return streak;
}

/**
 * Picks an undiscovered craftable molecule for the lightbulb hint system,
 * prioritizing simpler/lower-tier molecules first.
 */
export function pickHintTargetMolecule(
  unlockedAtoms: Set<number>,
  discoveredMolecules: Set<string>,
  currentPeriod: number,
  excludeId?: string,
  catalog: MoleculeDefinition[] = MOLECULES
): MoleculeDefinition | null {
  const candidates = catalog
    .filter(
      (m) =>
        !discoveredMolecules.has(m.id) &&
        isMoleculeCraftable(m, unlockedAtoms, currentPeriod)
    )
    .sort((a, b) => a.difficulty_tier - b.difficulty_tier || a.atom_count - b.atom_count);

  if (candidates.length === 0) return null;
  if (excludeId && candidates.length > 1) {
    const alt = candidates.find((m) => m.id !== excludeId);
    if (alt) return alt;
  }
  return candidates[0];
}


export const ATOM_DISCOVERY_REWARD_NA = 1;
export const ATOM_DISCOVERY_NA = ATOM_DISCOVERY_REWARD_NA;
export const PERIOD_GATE_REWARD_NA = 20;
export const PALIER_GATE_NA = PERIOD_GATE_REWARD_NA;
export const MISSION_REWARD_TIERS = [1, 3, 5, 10] as const;
export type MissionRewardTier = (typeof MISSION_REWARD_TIERS)[number];
export const DAILY_MOLECULE_REWARD_NA = 10;
export const DAILY_MOLECULE_BONUS_NA = DAILY_MOLECULE_REWARD_NA;
export const QUIZ_3D_REWARD_NA = 5;
export const INITIAL_NA_BALANCE = 15;

export const HINT_COSTS: Record<1 | 2 | 3, number> = {
  1: 10,
  2: 20,
  3: 35,
};

function findSmallestRingSize(nodes: SimpleNode[], edges: SimpleEdge[]): number {
  const n = nodes.length;
  if (n < 3 || edges.length < 3) return 0;
  const idToIdx = new Map<string, number>();
  nodes.forEach((nd, i) => idToIdx.set(nd.id, i));
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const e of edges) {
    const u = idToIdx.get(e.source);
    const v = idToIdx.get(e.target);
    if (u !== undefined && v !== undefined) {
      adj[u].push(v);
      adj[v].push(u);
    }
  }
  let best = Infinity;
  for (const e of edges) {
    const start = idToIdx.get(e.source)!;
    const goal = idToIdx.get(e.target)!;
    const dist = new Int16Array(n).fill(-1);
    const queue = [start];
    dist[start] = 0;
    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      if (dist[u] + 1 >= best) break;
      for (const v of adj[u]) {
        if ((u === start && v === goal) || (u === goal && v === start)) continue;
        if (v === goal) {
          best = Math.min(best, dist[u] + 2);
          break;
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

function formatElectronInstruction(charge: number, locale: LocaleCode): string {
  if (charge === 0) return '';
  const abs = Math.abs(charge);
  const plural = abs > 1 ? 's' : '';
  const chargeTxt = abs === 1 ? (charge > 0 ? '+1' : '−1') : charge > 0 ? `+${abs}` : `${abs}−`;
  if (locale === 'en') {
    if (charge < 0) {
      return `add ${abs} electron${plural} (+${abs} e⁻) for a ${chargeTxt} charge`;
    }
    return `remove ${abs} electron${plural} (−${abs} e⁻) for a ${chargeTxt} charge`;
  }
  if (charge < 0) {
    return `ajoutez ${abs} électron${plural} (+${abs} e⁻) pour obtenir la charge ${chargeTxt}`;
  }
  return `retirez ${abs} électron${plural} (−${abs} e⁻) pour obtenir la charge ${chargeTxt}`;
}

function describeHeavyBackbone(
  heavyNodes: SimpleNode[],
  heavyEdges: SimpleEdge[],
  startNode: SimpleNode,
  ringSize: number,
  locale: LocaleCode
): string {
  const isEn = locale === 'en';
  if (heavyNodes.length === 0) {
    return isEn ? '2 H atoms bonded directly (H–H)' : '2 atomes H liés directement (H–H)';
  }
  if (heavyNodes.length === 1) {
    return isEn
      ? `1 central atom (${startNode.symbol})`
      : `1 seul atome central (${startNode.symbol})`;
  }

  const idToIdx = new Map<string, number>();
  heavyNodes.forEach((n, i) => idToIdx.set(n.id, i));
  const adj: number[][] = Array.from({ length: heavyNodes.length }, () => []);
  for (const e of heavyEdges) {
    const u = idToIdx.get(e.source);
    const v = idToIdx.get(e.target);
    if (u !== undefined && v !== undefined) {
      adj[u].push(v);
      adj[v].push(u);
    }
  }

  if (ringSize > 0) {
    const counts = new Map<string, number>();
    for (const hn of heavyNodes) counts.set(hn.symbol, (counts.get(hn.symbol) ?? 0) + 1);
    const summary = Array.from(counts.entries())
      .map(([sym, c]) => (c > 1 ? `${c}× ${sym}` : sym))
      .join(' + ');
    return isEn
      ? `${ringSize}-membered ring (heavy skeleton: ${summary})`
      : `cycle à ${ringSize} chaînons (ossature lourde : ${summary})`;
  }

  // Try to trace a simple linear heavy chain if max heavy degree <= 2
  const maxDeg = Math.max(...adj.map((a) => a.length));
  if (maxDeg <= 2 && heavyNodes.length <= 6) {
    const startIdx = adj.findIndex((a) => a.length === 1);
    if (startIdx >= 0) {
      const chain: string[] = [];
      const visited = new Set<number>();
      let cur: number | undefined = startIdx;
      while (cur !== undefined) {
        visited.add(cur);
        chain.push(heavyNodes[cur].symbol);
        cur = adj[cur].find((nb) => !visited.has(nb));
      }
      if (chain.length === heavyNodes.length) {
        return isEn ? `chain ${chain.join(' — ')}` : `chaîne ${chain.join(' — ')}`;
      }
    }
  }

  // Otherwise describe central atom & its direct heavy neighbors
  const startIdx = idToIdx.get(startNode.id)!;
  const neighCounts = new Map<string, number>();
  for (const nbIdx of adj[startIdx]) {
    const sym = heavyNodes[nbIdx].symbol;
    neighCounts.set(sym, (neighCounts.get(sym) ?? 0) + 1);
  }
  const neighStr = Array.from(neighCounts.entries())
    .map(([sym, c]) => (c > 1 ? `${c}× ${sym}` : sym))
    .join(', ');
  return isEn
    ? `central ${startNode.symbol} bonded directly to ${neighStr} (${heavyNodes.length} heavy atoms total)`
    : `atome central ${startNode.symbol} relié directement à ${neighStr} (${heavyNodes.length} atomes lourds au total)`;
}

export function buildHintTiers(
  moleculeId: string,
  catalog: MoleculeDefinition[] = MOLECULES,
  locale: LocaleCode = 'fr'
): HintLevelInfo[] {
  const mol = catalog.find((m) => m.id === moleculeId) ?? MOLECULE_BY_ID.get(moleculeId);
  if (!mol) return [];
  const isEn = locale === 'en';

  const { nodes, edges } = parseRawMoleculeGraph(mol.graph_json, mol.charge);
  const heavyNodes = nodes.filter((n) => n.atomicNumber !== 1);
  const heavyIdSet = new Set(heavyNodes.map((n) => n.id));
  const heavyEdges = edges.filter((e) => heavyIdSet.has(e.source) && heavyIdSet.has(e.target));

  // Count full degree & heavy degree per node to pick the clearest starting atom
  const fullDeg = new Map<string, number>();
  const heavyDeg = new Map<string, number>();
  for (const n of nodes) {
    fullDeg.set(n.id, 0);
    heavyDeg.set(n.id, 0);
  }
  for (const e of edges) {
    fullDeg.set(e.source, (fullDeg.get(e.source) ?? 0) + 1);
    fullDeg.set(e.target, (fullDeg.get(e.target) ?? 0) + 1);
    if (heavyIdSet.has(e.source) && heavyIdSet.has(e.target)) {
      heavyDeg.set(e.source, (heavyDeg.get(e.source) ?? 0) + 1);
      heavyDeg.set(e.target, (heavyDeg.get(e.target) ?? 0) + 1);
    }
  }

  const startPool = heavyNodes.length > 0 ? heavyNodes : nodes;
  const startNode = startPool
    .slice()
    .sort((a, b) => {
      const hdDiff = (heavyDeg.get(b.id) ?? 0) - (heavyDeg.get(a.id) ?? 0);
      if (hdDiff !== 0) return hdDiff;
      const fdDiff = (fullDeg.get(b.id) ?? 0) - (fullDeg.get(a.id) ?? 0);
      if (fdDiff !== 0) return fdDiff;
      if (a.atomicNumber === 6 && b.atomicNumber !== 6) return -1;
      if (b.atomicNumber === 6 && a.atomicNumber !== 6) return 1;
      return b.atomicNumber - a.atomicNumber;
    })[0];

  const startAtom = ATOM_BY_Z.get(startNode.atomicNumber);
  const startLabel = startAtom
    ? `${isEn ? startAtom.name_en : startAtom.name_fr} (${startAtom.symbol})`
    : startNode.symbol;
  const ringSize = mol.has_ring ? findSmallestRingSize(heavyNodes, heavyEdges) : 0;

  // Exact recipe counts: heavy atoms sorted by count desc, then H at the end
  const recipeParts = Object.entries(mol.atom_composition)
    .map(([zStr, qty]) => ({ z: Number(zStr), sym: ATOM_BY_Z.get(Number(zStr))?.symbol ?? '?', qty }))
    .sort((a, b) => {
      if (a.z === 1) return 1;
      if (b.z === 1) return -1;
      return b.qty - a.qty || a.sym.localeCompare(b.sym);
    })
    .map((x) => `${x.qty}× ${x.sym}`);

  // Direct neighbors of starting atom
  const startNeighCounts = new Map<string, number>();
  for (const e of edges) {
    let otherId: string | null = null;
    if (e.source === startNode.id) otherId = e.target;
    else if (e.target === startNode.id) otherId = e.source;
    if (!otherId) continue;
    const otherSym = nodes.find((n) => n.id === otherId)?.symbol ?? '?';
    startNeighCounts.set(otherSym, (startNeighCounts.get(otherSym) ?? 0) + 1);
  }
  const startNeighSummary = Array.from(startNeighCounts.entries())
    .map(([sym, c]) => `${c}× ${sym}`)
    .join(', ');

  const electronNote = formatElectronInstruction(mol.charge, locale);
  const backbone = describeHeavyBackbone(heavyNodes, heavyEdges, startNode, ringSize, locale);
  const hasH = (mol.atom_composition[1] ?? 0) > 0;
  const molName = isEn ? mol.name_en : mol.name_fr;

  const tier1Parts = isEn
    ? [
        `Start by placing a ${startLabel} atom.`,
        ringSize > 0
          ? `Forms a ${ringSize}-atom ring.`
          : heavyNodes.length > 1
            ? `Contains ${heavyNodes.length} heavy atoms (excluding H).`
            : '1 central atom.',
        electronNote ? `Ion: ${electronNote}.` : '',
      ].filter(Boolean)
    : [
        `Commencez par poser un atome de ${startLabel}.`,
        ringSize > 0
          ? `Forme un cycle à ${ringSize} atomes.`
          : heavyNodes.length > 1
            ? `Comporte ${heavyNodes.length} atomes lourds (hors H).`
            : '1 seul atome central.',
        electronNote ? `Ion : ${electronNote}.` : '',
        `Famille : ${mol.academic_info_json.chemical_family}.`,
      ].filter(Boolean);

  const tier2Parts = isEn
    ? [
        `Exact recipe: ${recipeParts.join(', ')}.`,
        `Starting atom ${startNode.symbol} is bonded to: ${startNeighSummary}.`,
        electronNote ? `Charge: ${electronNote}.` : '',
      ].filter(Boolean)
    : [
        `Recette exacte : ${recipeParts.join(', ')}.`,
        `L’atome de départ ${startNode.symbol} est relié à : ${startNeighSummary}.`,
        electronNote ? `Charge : ${electronNote}.` : '',
      ].filter(Boolean);

  const tier3Parts = isEn
    ? [
        `${molName} (${mol.formula}) — ${backbone}.`,
        hasH && heavyNodes.length > 0
          ? `Tip: assemble just the heavy skeleton then click « Fill H »!`
          : '',
      ].filter(Boolean)
    : [
        `${molName} (${mol.formula}) — ${backbone}.`,
        hasH && heavyNodes.length > 0
          ? `Astuce : assemblez uniquement le squelette lourd puis cliquez sur « Compléter les H » !`
          : '',
      ].filter(Boolean);

  return [
    {
      level: 1,
      cost: HINT_COSTS[1],
      label: isEn ? 'Starting clue' : 'Piste de départ',
      content: tier1Parts.join(' '),
      startAtomZ: startNode.atomicNumber,
      startAtomSymbol: startNode.symbol,
    },
    {
      level: 2,
      cost: HINT_COSTS[2],
      label: isEn ? 'Exact recipe' : 'Recette exacte',
      content: tier2Parts.join(' '),
    },
    {
      level: 3,
      cost: HINT_COSTS[3],
      label: isEn ? 'Assembly guide' : 'Plan de montage',
      content: tier3Parts.join(' '),
    },
  ];
}

/**
 * Passive Nₐ recharge: +5 Nₐ every 6 minutes (doubled interval), capped at +30 Nₐ per claim,
 * guaranteeing a player is never permanently stuck without hints.
 */
export const PASSIVE_NA_INTERVAL_MS = 6 * 60 * 1000;
export const PASSIVE_NA_STEP = 5;
export const PASSIVE_NA_CAP = 30;
export const FREE_HINT_COOLDOWN_MS = 5 * 60 * 1000;

export function calculatePassiveNaAvailable(lastClaimIso: string, nowMs = Date.now()): number {
  const last = Date.parse(lastClaimIso);
  if (!Number.isFinite(last)) return 0;
  const elapsed = Math.max(0, nowMs - last);
  const steps = Math.floor(elapsed / PASSIVE_NA_INTERVAL_MS);
  return Math.min(PASSIVE_NA_CAP, steps * PASSIVE_NA_STEP);
}

export function getFreeHintRemainingMs(lastFreeHintIso: string | null, nowMs = Date.now()): number {
  if (!lastFreeHintIso) return 0;
  const last = Date.parse(lastFreeHintIso);
  if (!Number.isFinite(last)) return 0;
  return Math.max(0, FREE_HINT_COOLDOWN_MS - (nowMs - last));
}

/**
 * Anti-softlock progression simulator:
 * Starts ONLY from Hydrogen (Z=1), zero discovered molecules, Period 1,
 * and iteratively discovers all craftable seed molecules & claims all completed missions
 * (including completing daily challenges once Period 3 unlocks) until fixed point.
 */
export function simulateFullProgression(
  missions: MissionDefinition[],
  catalog: MoleculeDefinition[] = MOLECULES
): {
  unlockedAtoms: Set<number>;
  discoveredMolecules: Set<string>;
  currentPeriod: number;
  unreachedAtoms: number[];
  unclaimedMissions: string[];
  milestones: Array<{
    missionId: string;
    period: number;
    discoveredMoleculeCount: number;
    craftableMoleculeCount: number;
    requiredMoleculeCount: number;
  }>;
} {
  const unlockedAtoms = new Set<number>([1]);
  const discoveredMolecules = new Set<string>();
  const claimedMissions = new Set<string>();
  const milestones: Array<{
    missionId: string;
    period: number;
    discoveredMoleculeCount: number;
    craftableMoleculeCount: number;
    requiredMoleculeCount: number;
  }> = [];
  let currentPeriod = 1;
  let dailyCompletionsCount = 0;
  let quizCompletionsCount = 0;

  let changed = true;
  let safetyRounds = 0;

  while (changed && safetyRounds < 200) {
    changed = false;
    safetyRounds++;

    // 1. Discover every craftable molecule in catalog
    for (const mol of catalog) {
      if (!discoveredMolecules.has(mol.id) && isMoleculeCraftable(mol, unlockedAtoms, currentPeriod)) {
        discoveredMolecules.add(mol.id);
        changed = true;
      }
    }

    // 2. Once Period 2+ is reached, Quiz 3D & Daily challenges are accessible
    if (currentPeriod >= 2 && quizCompletionsCount < 10) {
      quizCompletionsCount = 10;
      changed = true;
    }
    if (currentPeriod >= 3 && dailyCompletionsCount < 7) {
      dailyCompletionsCount = 7;
      changed = true;
    }

    // 3. Evaluate & claim every eligible mission in unlocked periods
    for (const m of missions) {
      if (claimedMissions.has(m.id)) continue;
      if (m.required_period > currentPeriod) continue;
      const evalRes = evaluateMissionProgress(
        m,
        {
          unlockedAtoms,
          discoveredMolecules,
          currentPeriod,
          dailyCompletionsCount,
          quizCompletionsCount,
        },
        catalog
      );
      if (evalRes.isComplete) {
        claimedMissions.add(m.id);
        if (m.is_period_gate) {
          const requiredMoleculeCount =
            m.mission_type === 'specific_molecule'
              ? 1
              : m.mission_type === 'total_molecules'
                ? (m.params_json.targetCount ?? 1)
                : (m.params_json.minimumMoleculeCount ?? 0);
          milestones.push({
            missionId: m.id,
            period: m.required_period,
            discoveredMoleculeCount: discoveredMolecules.size,
            craftableMoleculeCount: catalog.filter((molecule) =>
              isMoleculeCraftable(molecule, unlockedAtoms, currentPeriod)
            ).length,
            requiredMoleculeCount,
          });
        }
        if (m.reward_atomic_number !== null) {
          unlockedAtoms.add(m.reward_atomic_number);
        }
        const nextPeriod = computeCurrentPeriod(unlockedAtoms);
        if (nextPeriod > currentPeriod) {
          currentPeriod = nextPeriod;
        }
        changed = true;
      }
    }
  }

  const unreachedAtoms: number[] = [];
  for (let z = 1; z <= 118; z++) {
    if (!unlockedAtoms.has(z)) unreachedAtoms.push(z);
  }
  const unclaimedMissions = missions.filter((m) => !claimedMissions.has(m.id)).map((m) => m.id);

  return {
    unlockedAtoms,
    discoveredMolecules,
    currentPeriod,
    unreachedAtoms,
    unclaimedMissions,
    milestones,
  };
}
