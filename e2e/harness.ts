import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ACHIEVEMENTS } from '../src/data/achievements';
import { ATOM_BY_Z } from '../src/data/atoms';
import { MOLECULES, MOLECULE_BY_ID } from '../src/data/molecules';
import * as progression from '../src/engine/progression';
import { getLocale, setLocale, type LocaleCode } from '../src/i18n';
import { useGameStore } from '../src/store/useGameStore';
import type { GraphEdge, GraphNode, MoleculeDefinition } from '../src/types/chemistry';

export type FeatureId =
  | 'F1'
  | 'F2'
  | 'F3'
  | 'F4'
  | 'F5'
  | 'F6'
  | 'F7'
  | 'F8'
  | 'F9'
  | 'F10'
  | 'F11'
  | 'F12'
  | 'F13'
  | 'F14'
  | 'F15';

export type TierId = 1 | 2 | 3 | 4;

export interface TestCase {
  id: string;
  tier: TierId;
  feature: FeatureId;
  features?: FeatureId[];
  title: string;
  run: () => Promise<void> | void;
}

// ============================================================================
// Assertions
// ============================================================================

export function assert(condition: unknown, message = 'Assertion failed'): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

export const assertTruthy: (condition: unknown, message?: string) => asserts condition = assert;

export function assertEqual<T>(actual: T, expected: T, message?: string): void {
  if (!Object.is(actual, expected)) {
    const prefix = message ? `${message}: ` : '';
    throw new Error(`${prefix}expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

export function assertNotEqual<T>(actual: T, unexpected: T, message?: string): void {
  if (Object.is(actual, unexpected)) {
    const prefix = message ? `${message}: ` : '';
    throw new Error(`${prefix}expected value different from ${JSON.stringify(unexpected)}`);
  }
}

export function assertDeepEqual(actual: unknown, expected: unknown, message?: string): void {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) {
    const prefix = message ? `${message}: ` : '';
    throw new Error(`${prefix}expected ${b}, got ${a}`);
  }
}

export function assertIncludes(haystack: string, needle: string, message?: string): void {
  if (!haystack.includes(needle)) {
    const prefix = message ? `${message}: ` : '';
    throw new Error(`${prefix}expected string to include ${JSON.stringify(needle)}`);
  }
}

export function assertNotIncludes(haystack: string, needle: string, message?: string): void {
  if (haystack.includes(needle)) {
    const prefix = message ? `${message}: ` : '';
    throw new Error(`${prefix}expected string NOT to include ${JSON.stringify(needle)}`);
  }
}

export function assertMatch(actual: string, pattern: RegExp, message?: string): void {
  if (!pattern.test(actual)) {
    const prefix = message ? `${message}: ` : '';
    throw new Error(`${prefix}expected string to match ${pattern}`);
  }
}

export function assertNotMatch(actual: string, pattern: RegExp, message?: string): void {
  if (pattern.test(actual)) {
    const prefix = message ? `${message}: ` : '';
    throw new Error(`${prefix}expected string NOT to match ${pattern}`);
  }
}

export function assertGreaterOrEqual(actual: number, min: number, message?: string): void {
  if (!(actual >= min)) {
    const prefix = message ? `${message}: ` : '';
    throw new Error(`${prefix}expected ${actual} >= ${min}`);
  }
}

export function assertLessOrEqual(actual: number, max: number, message?: string): void {
  if (!(actual <= max)) {
    const prefix = message ? `${message}: ` : '';
    throw new Error(`${prefix}expected ${actual} <= ${max}`);
  }
}

// ============================================================================
// Store Isolation & Zustand 5 + React 19 SSR Helpers
// ============================================================================

export function resetStoreClean(clearPersist = false): void {
  if (clearPersist) {
    const persistApi = (useGameStore as unknown as { persist?: { clearStorage?: () => void } }).persist;
    persistApi?.clearStorage?.();
  }
  setLocale('fr');
  useGameStore.getState().resetAllProgress();
  useGameStore.setState({
    difficultyMode: 'simplified',
    locale: 'fr',
    toasts: [],
    muted: true,
    activeView: 'lab',
    pendingDiscovery: null,
  });
}

export function getAchievementNaDelta(
  beforeUnlockedIds: readonly string[],
  afterUnlockedIds: readonly string[]
): number {
  const beforeSet = new Set(beforeUnlockedIds);
  let total = 0;
  for (const id of afterUnlockedIds) {
    if (!beforeSet.has(id)) {
      const ach = ACHIEVEMENTS.find((a) => a.id === id);
      if (ach) total += ach.reward_na;
    }
  }
  return total;
}

export function renderWithStoreState(
  patch: Record<string, unknown>,
  elementFactory: () => ReactElement,
  locale: LocaleCode = 'fr'
): string {
  const initialRef = useGameStore.getInitialState() as unknown as Record<string, unknown>;
  const savedInitial = { ...initialRef };
  const savedState = { ...(useGameStore.getState() as unknown as Record<string, unknown>) };
  const savedLocale = getLocale();

  try {
    const fullPatch: Record<string, unknown> = {
      muted: true,
      toasts: [],
      ...patch,
      locale,
    };
    Object.assign(initialRef, fullPatch);
    useGameStore.setState(fullPatch as never);
    setLocale(locale);
    return renderToStaticMarkup(elementFactory());
  } finally {
    for (const k of Object.keys(initialRef)) {
      if (!(k in savedInitial)) {
        delete initialRef[k];
      }
    }
    Object.assign(initialRef, savedInitial);
    useGameStore.setState(savedState as never);
    setLocale(savedLocale);
  }
}

// ============================================================================
// Crash-Proof Dynamic / Namespace Probing Helpers (Pre-M1..M4 safe)
// ============================================================================

export function asRecord(mod: unknown): Record<string, unknown> {
  return (mod ?? {}) as Record<string, unknown>;
}

export function getExport<T = unknown>(mod: unknown, name: string): T | undefined {
  return asRecord(mod)[name] as T | undefined;
}

export async function safeImportOptional(
  relPathFromRoot: string
): Promise<Record<string, unknown> | null> {
  try {
    const abs = path.resolve(process.cwd(), relPathFromRoot);
    if (!fs.existsSync(abs)) return null;
    const mod = await import(pathToFileURL(abs).href);
    return asRecord(mod);
  } catch {
    return null;
  }
}

export function readJsonFromSrc<T = Record<string, unknown>>(relPathFromSrc: string): T {
  const abs = path.resolve(process.cwd(), 'src', relPathFromSrc);
  return JSON.parse(fs.readFileSync(abs, 'utf8')) as T;
}

export function readTextFromSrc(relPathFromSrc: string): string {
  const abs = path.resolve(process.cwd(), 'src', relPathFromSrc);
  return fs.readFileSync(abs, 'utf8');
}

export async function discoverQuizComponent(): Promise<{
  filePath: string;
  exportName: string;
  Component: (props: Record<string, unknown>) => ReactElement | null;
} | null> {
  const candidateDirs = ['src/components/modals', 'src/components/views'];
  for (const dir of candidateDirs) {
    const absDir = path.resolve(process.cwd(), dir);
    if (!fs.existsSync(absDir)) continue;
    const files = fs
      .readdirSync(absDir)
      .filter((f) => /\.tsx$/i.test(f) && /quiz/i.test(f) && !/\.(test|spec)\./i.test(f));
    for (const file of files) {
      const rel = `${dir}/${file}`;
      const mod = await safeImportOptional(rel);
      if (!mod) continue;
      for (const [exportName, val] of Object.entries(mod)) {
        if (typeof val === 'function' && /quiz/i.test(exportName)) {
          return {
            filePath: rel,
            exportName,
            Component: val as (props: Record<string, unknown>) => ReactElement | null,
          };
        }
      }
      if (typeof mod.default === 'function') {
        return {
          filePath: rel,
          exportName: 'default',
          Component: mod.default as (props: Record<string, unknown>) => ReactElement | null,
        };
      }
    }
  }
  return null;
}

// ============================================================================
// HTML / Attribute Parsing Helpers (No JSDOM dependency)
// ============================================================================

export function extractTags(html: string, tagName: string): string[] {
  const regex = new RegExp(`<${tagName}\\b[^>]*>`, 'gi');
  return html.match(regex) ?? [];
}

export function extractInputs(html: string): { tag: string; placeholder?: string; id?: string; type?: string }[] {
  return extractTags(html, 'input').map((tag) => {
    const phMatch = tag.match(/\bplaceholder="([^"]*)"/i);
    const idMatch = tag.match(/\bid="([^"]*)"/i);
    const typeMatch = tag.match(/\btype="([^"]*)"/i);
    return {
      tag,
      placeholder: phMatch?.[1],
      id: idMatch?.[1],
      type: typeMatch?.[1],
    };
  });
}

export function extractButtons(html: string): { full: string; openTag: string; text: string; title?: string; ariaLabel?: string; className?: string }[] {
  const matches = html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi);
  const out: { full: string; openTag: string; text: string; title?: string; ariaLabel?: string; className?: string }[] = [];
  for (const m of matches) {
    const attrs = m[1] ?? '';
    const inner = (m[2] ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const title = attrs.match(/\btitle="([^"]*)"/i)?.[1];
    const ariaLabel = attrs.match(/\baria-label="([^"]*)"/i)?.[1];
    const className = attrs.match(/\bclass="([^"]*)"/i)?.[1];
    out.push({
      full: m[0],
      openTag: `<button${attrs}>`,
      text: inner,
      title,
      ariaLabel,
      className,
    });
  }
  return out;
}

export function extractSelectOptions(html: string, selectId: string): { value: string; text: string }[] {
  const selectRegex = new RegExp(`<select\\b[^>]*\\bid="${selectId}"[^>]*>([\\s\\S]*?)<\\/select>`, 'i');
  const m = html.match(selectRegex);
  if (!m) return [];
  const opts: { value: string; text: string }[] = [];
  for (const om of m[1].matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)) {
    const attrs = om[1] ?? '';
    const val = attrs.match(/\bvalue="([^"]*)"/i)?.[1] ?? '';
    const text = (om[2] ?? '').replace(/<[^>]+>/g, '').trim();
    opts.push({ value: val, text });
  }
  return opts;
}

// ============================================================================
// Domain Helpers
// ============================================================================

export const EXAMPLE_MENTION_PATTERN = /\bex\s*[:.]|\be\.g\.|\bpar exemple\b|\bfor example\b|\(ex\b|\(e\.g\b/i;

export function buildPositionedGraph(mol: MoleculeDefinition): {
  nodes: GraphNode[];
  edges: GraphEdge[];
} {
  const nodes: GraphNode[] = mol.graph_json.nodes.map((n, i) => {
    const atom = ATOM_BY_Z.get(
      Array.from(ATOM_BY_Z.values()).find((a) => a.symbol === n.symbol)?.atomic_number ?? 1
    )!;
    return {
      id: n.id,
      atomicNumber: atom.atomic_number,
      symbol: atom.symbol,
      position: [i * 1.4, (i % 3) * 0.4, (i % 2) * 0.3],
    };
  });
  const edges: GraphEdge[] = mol.graph_json.edges.map((e, i) => ({
    id: `e${i}`,
    source: e.source,
    target: e.target,
    order: e.order ?? 1,
  }));
  return { nodes, edges };
}

/**
 * Synthesizes a catalog molecule in `useGameStore` via real user-level workbench actions
 * (`clearWorkbench`, `setCharge`, `addAtomAtPosition`, `bondNodes`), triggering genuine
 * `evaluateWorkbenchMatch` and discovery/reward/mission/achievement updates.
 */
export function craftMoleculeOnWorkbench(mol: MoleculeDefinition): void {
  const store = useGameStore.getState();
  store.clearWorkbench();
  store.resetCharge();

  if (mol.charge !== 0) {
    useGameStore.getState().setCharge(mol.charge);
  }

  const symbolToZ = new Map<string, number>();
  for (const a of ATOM_BY_Z.values()) {
    symbolToZ.set(a.symbol, a.atomic_number);
  }

  const rawToStoreId = new Map<string, string>();
  mol.graph_json.nodes.forEach((rn, idx) => {
    const z = symbolToZ.get(rn.symbol);
    assert(z !== undefined, `Unknown symbol ${rn.symbol} in molecule ${mol.id}`);
    const ok = useGameStore
      .getState()
      .addAtomAtPosition(z, [idx * 1.8, (idx % 2) * 0.6, (idx % 3) * 0.3]);
    assert(ok, `addAtomAtPosition(${rn.symbol}, Z=${z}) failed for ${mol.id}`);
    const nodes = useGameStore.getState().nodes;
    rawToStoreId.set(rn.id, nodes[nodes.length - 1].id);
  });

  for (const re of mol.graph_json.edges) {
    const u = rawToStoreId.get(re.source);
    const v = rawToStoreId.get(re.target);
    assert(u && v, `Missing mapped node for edge ${re.source}-${re.target} in ${mol.id}`);
    const bonded = useGameStore.getState().bondNodes(u, v);
    assert(bonded, `bondNodes failed for ${re.source}-${re.target} in ${mol.id}`);
  }
}

export function getStoreQuizCount(state: unknown = useGameStore.getState()): number | undefined {
  const s = asRecord(state);
  if (typeof s.quizCompletionsCount === 'number') return s.quizCompletionsCount;
  if (Array.isArray(s.completedQuizSlugs)) return s.completedQuizSlugs.length;
  if (Array.isArray(s.completedQuizIds)) return s.completedQuizIds.length;
  return undefined;
}

export function getStoreQuizStateSlice(state: unknown = useGameStore.getState()): Record<string, unknown> {
  const s = asRecord(state);
  const slice: Record<string, unknown> = {};
  if ('quizCompletionsCount' in s) slice.quizCompletionsCount = s.quizCompletionsCount;
  if ('completedQuizSlugs' in s) slice.completedQuizSlugs = s.completedQuizSlugs;
  if ('completedQuizIds' in s) slice.completedQuizIds = s.completedQuizIds;
  return slice;
}

export function submitQuizViaStore(molId: string, answer: string): boolean {
  const state = asRecord(useGameStore.getState());
  if (typeof state.submitQuizAnswer === 'function') {
    return Boolean((state.submitQuizAnswer as (id: string, ans: string) => unknown)(molId, answer));
  }
  if (typeof state.submitQuiz3DAnswer === 'function') {
    return Boolean((state.submitQuiz3DAnswer as (id: string, ans: string) => unknown)(molId, answer));
  }
  const matchFn =
    getExport<(input: string, mol: unknown) => boolean>(progression, 'matchQuizAnswer') ??
    getExport<(mol: unknown, input: string) => boolean>(progression, 'isQuiz3DAnswerMatch');
  const mol = MOLECULE_BY_ID.get(molId);
  const checkMatch = () => {
    if (!matchFn || !mol) return false;
    // Handle both (input, mol) and (mol, input) parameter orders defensively
    return matchFn.length >= 2
      ? Boolean(
          (progression as Record<string, unknown>).matchQuizAnswer
            ? (matchFn as (a: string, m: unknown) => boolean)(answer, mol)
            : (matchFn as (m: unknown, a: string) => boolean)(mol, answer)
        )
      : false;
  };
  if (typeof state.completeQuizMolecule === 'function') {
    if (!checkMatch()) return false;
    (state.completeQuizMolecule as (id: string) => unknown)(molId);
    return true;
  }
  if (typeof state.recordQuiz3DSuccess === 'function') {
    if (!checkMatch()) return false;
    (state.recordQuiz3DSuccess as (id: string) => unknown)(molId);
    return true;
  }
  throw new Error('Store missing submitQuizAnswer / submitQuiz3DAnswer / completeQuizMolecule / recordQuiz3DSuccess action');
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toSubscriptDigits(formula: string): string {
  const map: Record<string, string> = {
    '0': '₀',
    '1': '₁',
    '2': '₂',
    '3': '₃',
    '4': '₄',
    '5': '₅',
    '6': '₆',
    '7': '₇',
    '8': '₈',
    '9': '₉',
  };
  return formula.replace(/\d/g, (d) => map[d] ?? d);
}

/**
 * Verifies Quiz 3D rendered HTML leaks NO molecule name (FR/EN/IUPAC), formula, or 3D aria-label name
 * across the entire MOLECULES catalog, while permitting non-leaking aria-labels such as
 * `aria-label="3D: ???"` or `aria-label="3D: Molécule mystère"`.
 */
export function assertQuizHtmlNoLeak(html: string, locale: 'fr' | 'en', contextLabel = 'Quiz 3D'): void {
  // 1. Check aria-label="3D: ..." specifically: allow "???" or mystery labels, forbid any catalog molecule name/formula
  for (const m of html.matchAll(/aria-label="3D:\s*([^"]+)"/gi)) {
    const labelVal = m[1].trim().toLowerCase();
    const leaked = MOLECULES.find(
      (mol) =>
        mol.name_fr.toLowerCase() === labelVal ||
        mol.name_en.toLowerCase() === labelVal ||
        mol.formula.toLowerCase() === labelVal ||
        (mol.academic_info_json.iupac_name ?? '').toLowerCase() === labelVal
    );
    assert(
      !leaked,
      `${contextLabel} (${locale}) leaked molecule in aria-label="3D: ${m[1]}" (${leaked?.id ?? ''})`
    );
  }

  // 2. Collect visible text + user-facing attributes (excluding raw Tailwind classes / HTML attribute keys)
  const visibleText = html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const attrTexts: string[] = [];
  for (const attr of html.matchAll(/\b(?:aria-label|title|alt|placeholder)="([^"]*)"/gi)) {
    attrTexts.push(attr[1]);
  }
  const surfaceText = `${visibleText} ${attrTexts.join(' ')}`;

  for (const mol of MOLECULES) {
    for (const candidate of [mol.name_fr, mol.name_en, mol.academic_info_json.iupac_name ?? '']) {
      const trimmed = candidate.trim();
      if (trimmed.length < 3) continue;
      const nameRx = new RegExp(`(?:^|[^\\p{L}\\p{N}])${escapeRegExp(trimmed)}(?=$|[^\\p{L}\\p{N}])`, 'iu');
      assert(
        !nameRx.test(surfaceText),
        `${contextLabel} (${locale}) leaked molecule name/IUPAC ${JSON.stringify(trimmed)} (${mol.id})`
      );
    }

    const formula = mol.formula.trim();
    if (formula.length >= 2) {
      const formulaRx = new RegExp(`(?:^|[^A-Za-z0-9])${escapeRegExp(formula)}(?=$|[^A-Za-z0-9])`);
      assert(
        !formulaRx.test(surfaceText),
        `${contextLabel} (${locale}) leaked formula ${JSON.stringify(formula)} (${mol.id})`
      );
      const subFormula = toSubscriptDigits(formula);
      if (subFormula !== formula) {
        assert(
          !surfaceText.includes(subFormula),
          `${contextLabel} (${locale}) leaked subscript formula ${JSON.stringify(subFormula)} (${mol.id})`
        );
      }
    }
  }
}

export function getAllCatalogSymbols(): Set<string> {
  return new Set(MOLECULES.flatMap((m) => m.graph_json.nodes.map((n) => n.symbol)));
}

interface LayoutElement {
  tag: string;
  className: string;
  domIndex: number;
}

type BreakpointMode = 'mobile' | 'desktop';
const DESKTOP_BP_CASCADE = ['', 'sm', 'md', 'lg', 'xl', '2xl'] as const;
const MOBILE_BP_CASCADE = [''] as const;

function splitClassTokensByBp(className: string | undefined): Map<string, string[]> {
  const byBp = new Map<string, string[]>();
  if (!className) return byBp;
  for (const raw of className.trim().split(/\s+/)) {
    if (!raw) continue;
    const m = raw.match(/^(sm|md|lg|xl|2xl):(.+)$/);
    const bp = m ? m[1] : '';
    const utility = m ? m[2] : raw;
    const list = byBp.get(bp) ?? [];
    list.push(utility);
    byBp.set(bp, list);
  }
  return byBp;
}

function isTokenVisibleAtBp(className: string | undefined, bp: BreakpointMode): boolean {
  const byBp = splitClassTokensByBp(className);
  const cascade = bp === 'mobile' ? MOBILE_BP_CASCADE : DESKTOP_BP_CASCADE;
  let visible = true;
  for (const b of cascade) {
    for (const u of byBp.get(b) ?? []) {
      if (u === 'hidden') visible = false;
      else if (/^(inline-flex|flex|inline-block|inline|block|grid|inline-grid|contents)$/.test(u)) {
        visible = true;
      }
    }
  }
  return visible;
}

function isFlexOrGridAtBp(className: string | undefined, bp: BreakpointMode): boolean {
  const byBp = splitClassTokensByBp(className);
  const cascade = bp === 'mobile' ? MOBILE_BP_CASCADE : DESKTOP_BP_CASCADE;
  let isContainer = false;
  for (const b of cascade) {
    for (const u of byBp.get(b) ?? []) {
      if (/^(inline-flex|flex|inline-grid|grid)$/.test(u)) isContainer = true;
      else if (/^(block|inline-block|inline|hidden|contents)$/.test(u)) isContainer = false;
    }
  }
  return isContainer;
}

function isFlexRowReverseAtBp(className: string | undefined, bp: BreakpointMode): boolean {
  const byBp = splitClassTokensByBp(className);
  const cascade = bp === 'mobile' ? MOBILE_BP_CASCADE : DESKTOP_BP_CASCADE;
  let reversed = false;
  for (const b of cascade) {
    for (const u of byBp.get(b) ?? []) {
      if (u === 'flex-row-reverse') reversed = true;
      else if (/^(flex-row|flex-col|flex-col-reverse)$/.test(u)) reversed = false;
    }
  }
  return reversed;
}

function getCssOrderAtBp(className: string | undefined, bp: BreakpointMode): number {
  const byBp = splitClassTokensByBp(className);
  const cascade = bp === 'mobile' ? MOBILE_BP_CASCADE : DESKTOP_BP_CASCADE;
  let order = 0;
  for (const b of cascade) {
    for (const u of byBp.get(b) ?? []) {
      if (u === 'order-first') order = -9999;
      else if (u === 'order-last') order = 9999;
      else if (u === 'order-none') order = 0;
      else {
        const m = u.match(/^(-?)order-(\d+)$/);
        if (m) {
          const val = Number(m[2]);
          order = m[1] === '-' ? -val : val;
        }
      }
    }
  }
  return order;
}

function isDisplayContents(className: string | undefined): boolean {
  return /\bcontents\b/.test(className ?? '');
}

export function analyzeToolbarEraseTrashOrder(html: string): {
  eraseButtons: ReturnType<typeof extractButtons>;
  trashButtons: ReturnType<typeof extractButtons>;
  mobileTrashBeforeErase: boolean;
  desktopEraseBeforeTrash: boolean;
} {
  const buttons = extractButtons(html);
  const isErase = (b: (typeof buttons)[number]) =>
    /gomme|eraser/i.test(`${b.title ?? ''} ${b.ariaLabel ?? ''} ${b.text}`);
  const isTrash = (b: (typeof buttons)[number]) =>
    /vider le plateau|clear workbench/i.test(`${b.title ?? ''} ${b.ariaLabel ?? ''} ${b.text}`);

  // Parse HTML tag stack to capture each button's DOM index and layout ancestor chain
  const voidTags = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr',
    'path', 'circle', 'ellipse', 'line', 'polygon', 'polyline', 'rect', 'stop', 'use',
  ]);
  const stack: LayoutElement[] = [];
  const buttonLayouts: {
    button: (typeof buttons)[number];
    self: LayoutElement;
    ancestors: LayoutElement[];
  }[] = [];

  let domCounter = 0;
  let btnCursor = 0;
  const tagRx = /<(\/?)([a-zA-Z0-9-]+)([^>]*)>/g;
  for (const m of html.matchAll(tagRx)) {
    const isClose = m[1] === '/';
    const tag = m[2].toLowerCase();
    const attrs = m[3] ?? '';
    const isSelfClosing = attrs.trimEnd().endsWith('/') || (!isClose && voidTags.has(tag));

    if (isClose) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tag) {
          stack.length = i;
          break;
        }
      }
      continue;
    }

    const className = attrs.match(/\bclass="([^"]*)"/i)?.[1] ?? '';
    const el: LayoutElement = { tag, className, domIndex: domCounter++ };

    if (tag === 'button' && btnCursor < buttons.length) {
      buttonLayouts.push({
        button: buttons[btnCursor],
        self: el,
        ancestors: stack.filter((a) => !isDisplayContents(a.className)),
      });
      btnCursor++;
    }

    if (!isSelfClosing) {
      stack.push(el);
    }
  }

  const eraseNodes = buttonLayouts.filter((n) => isErase(n.button));
  const trashNodes = buttonLayouts.filter((n) => isTrash(n.button));
  const eraseButtons = eraseNodes.map((n) => n.button);
  const trashButtons = trashNodes.map((n) => n.button);

  if (eraseNodes.length === 0 || trashNodes.length === 0) {
    return { eraseButtons, trashButtons, mobileTrashBeforeErase: false, desktopEraseBeforeTrash: false };
  }

  const isButtonVisible = (node: (typeof buttonLayouts)[number], bp: BreakpointMode): boolean =>
    isTokenVisibleAtBp(node.self.className, bp) &&
    node.ancestors.every((a) => isTokenVisibleAtBp(a.className, bp));

  const isVisuallyBefore = (
    first: (typeof buttonLayouts)[number],
    second: (typeof buttonLayouts)[number],
    bp: BreakpointMode
  ): boolean => {
    const chainA = [...first.ancestors, first.self];
    const chainB = [...second.ancestors, second.self];
    let lcaIdx = -1;
    const minLen = Math.min(chainA.length, chainB.length);
    for (let i = 0; i < minLen; i++) {
      if (chainA[i].domIndex === chainB[i].domIndex) {
        lcaIdx = i;
      } else {
        break;
      }
    }

    if (lcaIdx < 0) {
      return first.self.domIndex < second.self.domIndex;
    }

    const lca = chainA[lcaIdx];
    const branchA = chainA[lcaIdx + 1] ?? first.self;
    const branchB = chainB[lcaIdx + 1] ?? second.self;

    const lcaIsFlexOrGrid = isFlexOrGridAtBp(lca.className, bp);
    const reversed = lcaIsFlexOrGrid && isFlexRowReverseAtBp(lca.className, bp);

    if (lcaIsFlexOrGrid) {
      const orderA = getCssOrderAtBp(branchA.className, bp);
      const orderB = getCssOrderAtBp(branchB.className, bp);
      if (orderA !== orderB) {
        return reversed ? orderA > orderB : orderA < orderB;
      }
    }

    const domBefore = branchA.domIndex < branchB.domIndex;
    return reversed ? !domBefore : domBefore;
  };

  const mobileErase = eraseNodes.filter((n) => isButtonVisible(n, 'mobile'));
  const mobileTrash = trashNodes.filter((n) => isButtonVisible(n, 'mobile'));
  const desktopErase = eraseNodes.filter((n) => isButtonVisible(n, 'desktop'));
  const desktopTrash = trashNodes.filter((n) => isButtonVisible(n, 'desktop'));

  const mobileTrashBeforeErase =
    mobileTrash.length > 0 &&
    mobileErase.length > 0 &&
    isVisuallyBefore(mobileTrash[0], mobileErase[0], 'mobile');

  const desktopEraseBeforeTrash =
    desktopErase.length > 0 &&
    desktopTrash.length > 0 &&
    isVisuallyBefore(desktopErase[0], desktopTrash[0], 'desktop');

  return { eraseButtons, trashButtons, mobileTrashBeforeErase, desktopEraseBeforeTrash };
}

