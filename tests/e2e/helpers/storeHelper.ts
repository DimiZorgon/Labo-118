import { ATOM_BY_SYMBOL } from '../../../src/data/atoms';
import { MOLECULES, MOLECULE_BY_ID } from '../../../src/data/molecules';
import * as progression from '../../../src/engine/progression';
import { setLocale, type LocaleCode } from '../../../src/i18n';
import { useGameStore } from '../../../src/store/useGameStore';
import type { MoleculeDefinition } from '../../../src/types/chemistry';
import { clearMiniStorage } from './miniDom';

export function resetStore(locale: LocaleCode = 'fr'): void {
  clearMiniStorage();
  setLocale(locale);
  useGameStore.getState().setLocale(locale);
  useGameStore.getState().resetAllProgress();
  useGameStore.setState({ toasts: [] });
}

export function getRequiredAtomsForMolecule(mol: MoleculeDefinition): number[] {
  const set = new Set<number>(
    Object.entries(mol.atom_composition)
      .filter(([, count]) => count > 0)
      .map(([z]) => Number(z))
  );
  if (mol.is_ion) {
    // Ions require Period 3 (Ne Z=10 unlocked)
    set.add(2);
    set.add(10);
  }
  set.add(1);
  return Array.from(set).sort((a, b) => a - b);
}

export function ensureAtomsUnlockedForMolecule(mol: MoleculeDefinition): void {
  const needed = getRequiredAtomsForMolecule(mol);
  const current = new Set(useGameStore.getState().unlockedAtoms);
  for (const z of needed) current.add(z);
  useGameStore.setState({ unlockedAtoms: Array.from(current).sort((a, b) => a - b) });
}

/**
 * Builds any catalog molecule on the store workbench using ONLY public store actions:
 * addAtomAtPosition, bondNodes, setCharge, resetCharge, clearWorkbench.
 */
export function buildMoleculeOnWorkbench(
  moleculeId: string,
  opts: { clearFirst?: boolean; unlockRequired?: boolean } = {}
): MoleculeDefinition {
  const mol = MOLECULE_BY_ID.get(moleculeId) ?? MOLECULES.find((m) => m.slug === moleculeId);
  if (!mol) {
    throw new Error(`Unknown molecule id/slug: ${moleculeId}`);
  }

  const { clearFirst = true, unlockRequired = false } = opts;
  if (unlockRequired) {
    ensureAtomsUnlockedForMolecule(mol);
  }
  if (clearFirst) {
    useGameStore.getState().clearWorkbench();
  }

  // Apply target charge before bonding if charged (needed for H3O+ / BH4- strict valence rules)
  if (mol.charge !== 0) {
    useGameStore.getState().resetCharge();
    const step = mol.charge > 0 ? 1 : -1;
    for (let i = 0; i < Math.abs(mol.charge); i++) {
      useGameStore.getState().setCharge(step);
    }
  } else if (useGameStore.getState().charge !== 0) {
    useGameStore.getState().resetCharge();
  }

  // Place heavy atoms first, then hydrogens, to avoid premature partial-molecule matches where possible
  const rawNodes = mol.graph_json.nodes;
  const heavyNodes = rawNodes.filter((n) => n.symbol !== 'H');
  const hNodes = rawNodes.filter((n) => n.symbol === 'H');
  const orderedNodes = [...heavyNodes, ...hNodes];

  const rawToStoreId = new Map<string, string>();
  let idx = 0;
  for (const raw of orderedNodes) {
    const atom = ATOM_BY_SYMBOL.get(raw.symbol);
    if (!atom) throw new Error(`Unknown symbol in graph: ${raw.symbol}`);
    const pos: [number, number, number] = [(idx % 6) * 1.4, Math.floor(idx / 6) * 1.4, 0];
    idx++;
    const ok = useGameStore.getState().addAtomAtPosition(atom.atomic_number, pos, null);
    if (!ok) {
      throw new Error(`Failed to place atom ${raw.symbol} (Z=${atom.atomic_number}) for ${mol.slug}`);
    }
    const storeNodes = useGameStore.getState().nodes;
    const created = storeNodes[storeNodes.length - 1];
    rawToStoreId.set(raw.id, created.id);
  }

  // Deduplicate undirected edges from graph_json
  const seenEdges = new Set<string>();
  for (const edge of mol.graph_json.edges) {
    const a = rawToStoreId.get(edge.source);
    const b = rawToStoreId.get(edge.target);
    if (!a || !b || a === b) continue;
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (seenEdges.has(key)) continue;
    seenEdges.add(key);
    const ok = useGameStore.getState().bondNodes(a, b);
    if (!ok) {
      throw new Error(`Failed to bond ${edge.source}--${edge.target} for ${mol.slug}`);
    }
  }

  return mol;
}

export function buildCustomGraphOnWorkbench(
  nodes: Array<{ symbol: string; pos?: [number, number, number] }>,
  edges: Array<[number, number]>,
  charge = 0
): string[] {
  useGameStore.getState().clearWorkbench();
  if (charge !== 0) {
    const step = charge > 0 ? 1 : -1;
    for (let i = 0; i < Math.abs(charge); i++) {
      useGameStore.getState().setCharge(step);
    }
  }

  const createdIds: string[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const spec = nodes[i];
    const atom = ATOM_BY_SYMBOL.get(spec.symbol);
    if (!atom) throw new Error(`Unknown symbol: ${spec.symbol}`);
    const pos: [number, number, number] = spec.pos ?? [i * 1.6, 0, 0];
    const ok = useGameStore.getState().addAtomAtPosition(atom.atomic_number, pos, null);
    if (!ok) throw new Error(`Failed to add ${spec.symbol}`);
    const storeNodes = useGameStore.getState().nodes;
    createdIds.push(storeNodes[storeNodes.length - 1].id);
  }

  for (const [u, v] of edges) {
    useGameStore.getState().bondNodes(createdIds[u], createdIds[v]);
  }
  return createdIds;
}

export interface Quiz3DSubmitResult {
  hasStoreSupport: boolean;
  accepted: boolean;
  naDelta: number;
  countDelta: number;
}

export function getQuizCompletionsCount(state: unknown = useGameStore.getState()): number | undefined {
  const s = state as Record<string, unknown>;
  return typeof s.quizCompletionsCount === 'number' ? s.quizCompletionsCount : undefined;
}

export function getCompletedQuizIds(state: unknown = useGameStore.getState()): string[] | undefined {
  const s = state as Record<string, unknown>;
  if (Array.isArray(s.completedQuizSlugs)) return s.completedQuizSlugs as string[];
  if (Array.isArray(s.completedQuizIds)) return s.completedQuizIds as string[];
  return undefined;
}

/**
 * Adapter for Quiz 3D store submission supporting both `submitQuiz3DAnswer(moleculeId, answer)`
 * and `recordQuiz3DSuccess(moleculeId)` + `isQuiz3DAnswerMatch(mol, answer)` per PROJECT.md.
 */
export function submitQuiz3D(moleculeId: string, answer: string): Quiz3DSubmitResult {
  const state = useGameStore.getState() as unknown as Record<string, unknown>;
  const beforeNa = useGameStore.getState().naBalance;
  const beforeCount = getQuizCompletionsCount(state) ?? 0;

  if (typeof state.submitQuiz3DAnswer === 'function') {
    const fn = state.submitQuiz3DAnswer as (id: string, ans: string) => unknown;
    const ret = fn(moleculeId, answer);
    const afterNa = useGameStore.getState().naBalance;
    const afterCount = getQuizCompletionsCount() ?? 0;
    const accepted =
      typeof ret === 'boolean'
        ? ret
        : typeof ret === 'object' && ret !== null && 'correct' in ret
          ? Boolean((ret as { correct: boolean }).correct)
          : typeof ret === 'object' && ret !== null && 'ok' in ret
            ? Boolean((ret as { ok: boolean }).ok)
            : afterCount > beforeCount || afterNa > beforeNa;
    return {
      hasStoreSupport: true,
      accepted,
      naDelta: afterNa - beforeNa,
      countDelta: afterCount - beforeCount,
    };
  }

  if (typeof state.recordQuiz3DSuccess === 'function') {
    const mol = MOLECULE_BY_ID.get(moleculeId);
    const matcher = (progression as Record<string, unknown>).isQuiz3DAnswerMatch as
      | ((m: MoleculeDefinition, a: string) => boolean)
      | undefined;
    if (!mol || typeof matcher !== 'function') {
      return { hasStoreSupport: false, accepted: false, naDelta: 0, countDelta: 0 };
    }
    const matched = matcher(mol, answer);
    if (matched) {
      const fn = state.recordQuiz3DSuccess as (id: string) => unknown;
      fn(moleculeId);
    }
    const afterNa = useGameStore.getState().naBalance;
    const afterCount = getQuizCompletionsCount() ?? 0;
    return {
      hasStoreSupport: true,
      accepted: matched,
      naDelta: afterNa - beforeNa,
      countDelta: afterCount - beforeCount,
    };
  }

  return { hasStoreSupport: false, accepted: false, naDelta: 0, countDelta: 0 };
}

const modalGlob = import.meta.glob('../../../src/components/modals/*.tsx');

export async function loadQuiz3DModal(): Promise<
  React.ComponentType<{ open: boolean; onClose: () => void }> | null
> {
  const loader = modalGlob['../../../src/components/modals/Quiz3DModal.tsx'];
  if (!loader) return null;
  const mod = (await loader()) as Record<string, unknown>;
  const comp = (mod.Quiz3DModal ?? mod.default ?? null) as
    | React.ComponentType<{ open: boolean; onClose: () => void }>
    | null;
  return comp;
}
