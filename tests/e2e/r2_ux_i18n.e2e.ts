import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../../src/App';
import { AtomDock } from '../../src/components/lab3d/AtomDock';
import { HintPopover } from '../../src/components/lab3d/HintPopover';
import { LabToolbar } from '../../src/components/lab3d/LabToolbar';
import { DailyMoleculeModal } from '../../src/components/modals/DailyMoleculeModal';
import { OnboardingModal } from '../../src/components/modals/OnboardingModal';
import { SettingsModal } from '../../src/components/modals/SettingsModal';
import { CodexView } from '../../src/components/views/CodexView';
import { MISSIONS } from '../../src/data/missions';
import { getMissionText, t, type LocaleCode } from '../../src/i18n';
import enJson from '../../src/i18n/en.json';
import frJson from '../../src/i18n/fr.json';
import { useGameStore } from '../../src/store/useGameStore';
import {
  clickElement,
  dispatchCancelEvent,
  dispatchKeyDown,
  mountMiniDom,
  type MiniNode,
  type MountedMiniDom,
} from './helpers/miniDom';
import { loadQuiz3DModal, resetStore } from './helpers/storeHelper';

const FORBIDDEN_EXAMPLE_RE = /(ex\s*[:.]|e\.g\.?|par exemple|for example)/i;

function collectPlaceholderKeys(
  obj: Record<string, unknown>,
  prefix = ''
): Array<{ key: string; value: string }> {
  const out: Array<{ key: string; value: string }> = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      out.push(...collectPlaceholderKeys(v as Record<string, unknown>, path));
    } else if (/placeholder/i.test(k) && typeof v === 'string') {
      out.push({ key: path, value: v });
    }
  }
  return out;
}

function isHiddenAtBreakpoint(el: MiniNode, bp: 'mobile' | 'desktop'): boolean {
  if (el.hasAttribute('hidden')) return true;
  const classes = el.className.split(/\s+/).filter(Boolean);
  const displayBase = new Set(['block', 'inline', 'inline-block', 'flex', 'inline-flex', 'grid', 'contents']);

  if (bp === 'mobile') {
    const hasHidden = classes.includes('hidden');
    const hasBaseDisplay = classes.some((c) => displayBase.has(c));
    return hasHidden && !hasBaseDisplay;
  }

  // desktop (>=1024px)
  const desktopHides = classes.some((c) =>
    ['sm:hidden', 'md:hidden', 'lg:hidden', 'xl:hidden'].includes(c)
  );
  if (desktopHides) {
    const desktopShows = classes.some((c) =>
      /^(sm|md|lg|xl):(block|inline|inline-block|flex|inline-flex|grid|contents)$/.test(c)
    );
    if (!desktopShows) return true;
  }
  if (classes.includes('hidden')) {
    const desktopShows = classes.some((c) =>
      /^(sm|md|lg|xl):(block|inline|inline-block|flex|inline-flex|grid|contents)$/.test(c)
    );
    if (!desktopShows) return true;
  }
  return false;
}

function parseOrderToken(token: string): number | null {
  if (token === 'order-first') return -9999;
  if (token === 'order-last') return 9999;
  if (token === 'order-none') return 0;
  const m = token.match(/^(-?)order-(\d+)$/);
  if (m) {
    const num = Number(m[2]);
    return m[1] === '-' ? -num : num;
  }
  const arb = token.match(/^order-\[(-?\d+)\]$/);
  if (arb) return Number(arb[1]);
  return null;
}

function getEffectiveOrder(el: MiniNode, bp: 'mobile' | 'desktop'): number {
  const classes = el.className.split(/\s+/).filter(Boolean);
  let order = 0;
  for (const c of classes) {
    if (!c.includes(':')) {
      const parsed = parseOrderToken(c);
      if (parsed !== null) order = parsed;
    }
  }
  if (bp === 'desktop') {
    for (const prefix of ['sm:', 'md:', 'lg:', 'xl:']) {
      for (const c of classes) {
        if (c.startsWith(prefix)) {
          const parsed = parseOrderToken(c.slice(prefix.length));
          if (parsed !== null) order = parsed;
        }
      }
    }
  }
  return order;
}

function isDisplayContents(el: MiniNode, bp: 'mobile' | 'desktop'): boolean {
  const classes = el.className.split(/\s+/).filter(Boolean);
  let isContents = classes.includes('contents');
  if (bp === 'desktop') {
    for (const prefix of ['sm:', 'md:', 'lg:', 'xl:']) {
      for (const c of classes) {
        if (!c.startsWith(prefix)) continue;
        const sub = c.slice(prefix.length);
        if (sub === 'contents') isContents = true;
        else if (['flex', 'inline-flex', 'block', 'grid', 'inline'].includes(sub)) isContents = false;
      }
    }
  }
  return isContents;
}

function collectVisibleButtonsInOrder(
  container: MiniNode,
  bp: 'mobile' | 'desktop'
): MiniNode[] {
  const gatherFlexItems = (parent: MiniNode): MiniNode[] => {
    const items: MiniNode[] = [];
    for (const child of parent.children) {
      if (isHiddenAtBreakpoint(child, bp)) continue;
      if (isDisplayContents(child, bp)) {
        items.push(...gatherFlexItems(child));
      } else {
        items.push(child);
      }
    }
    return items
      .map((node, idx) => ({ node, idx, order: getEffectiveOrder(node, bp) }))
      .sort((a, b) => a.order - b.order || a.idx - b.idx)
      .map((x) => x.node);
  };

  const out: MiniNode[] = [];
  const walk = (node: MiniNode) => {
    if (isHiddenAtBreakpoint(node, bp)) return;
    if (node.tagName === 'BUTTON') {
      out.push(node);
      return;
    }
    for (const item of gatherFlexItems(node)) {
      walk(item);
    }
  };
  walk(container);
  return out;
}

function identifyToolId(btn: MiniNode, locale: LocaleCode): string | null {
  const label = `${btn.getAttribute('title') ?? ''} ${btn.getAttribute('aria-label') ?? ''} ${btn.textContent}`.trim();
  const keys = ['place', 'move', 'link', 'erase', 'fillH', 'undo', 'trash', 'recenter'] as const;
  for (const key of keys) {
    const expected = t(`lab.tools.${key}`, undefined, locale);
    if (
      btn.getAttribute('title') === expected ||
      btn.getAttribute('aria-label') === expected ||
      label.includes(expected)
    ) {
      return key;
    }
  }
  return null;
}

async function getToolSequence(bp: 'mobile' | 'desktop', locale: LocaleCode): Promise<string[]> {
  const mounted = await mountMiniDom(React.createElement(LabToolbar, { onOpenHints: () => {} }));
  try {
    const toolbar = mounted.query('[role="toolbar"]');
    expect(toolbar).not.toBeNull();
    const buttons = collectVisibleButtonsInOrder(toolbar!, bp);
    return buttons
      .map((b) => identifyToolId(b, locale))
      .filter((id): id is string => id !== null);
  } finally {
    await mounted.unmount();
  }
}

describe('R2 — F3: Mobile Toolbar Swap (erase vs trash)', () => {
  let mounted: MountedMiniDom | null = null;

  beforeEach(() => {
    resetStore('fr');
  });

  afterEach(async () => {
    if (mounted) {
      await mounted.unmount();
      mounted = null;
    }
  });

  it('F3-T1-1: mobile (<640px) swaps erase and trash positions relative to desktop baseline', async () => {
    const mobileSeq = await getToolSequence('mobile', 'fr');
    const desktopSeq = await getToolSequence('desktop', 'fr');

    const mErase = mobileSeq.indexOf('erase');
    const mTrash = mobileSeq.indexOf('trash');
    expect(mErase).toBeGreaterThanOrEqual(0);
    expect(mTrash).toBeGreaterThanOrEqual(0);
    expect(mTrash).toBeLessThan(mErase);

    const swappedBack = mobileSeq.slice();
    swappedBack[mErase] = 'trash';
    swappedBack[mTrash] = 'erase';
    expect(swappedBack).toEqual(desktopSeq);
  });

  it('F3-T1-2: desktop (>=1024px) preserves original tool sequence (place, move, link, erase, fillH, undo, trash, recenter)', async () => {
    const desktopSeq = await getToolSequence('desktop', 'fr');
    expect(desktopSeq).toEqual(['place', 'move', 'link', 'erase', 'fillH', 'undo', 'trash', 'recenter']);
  });

  it('F3-T1-3: LabToolbar exposes localized accessible names for erase and trash in FR and EN', () => {
    useGameStore.getState().setLocale('fr');
    const htmlFr = renderToStaticMarkup(React.createElement(LabToolbar, { onOpenHints: () => {} }));
    expect(htmlFr).toContain(t('lab.tools.erase', undefined, 'fr'));
    expect(htmlFr).toContain(t('lab.tools.trash', undefined, 'fr'));

    useGameStore.getState().setLocale('en');
    const htmlEn = renderToStaticMarkup(React.createElement(LabToolbar, { onOpenHints: () => {} }));
    expect(htmlEn).toContain(t('lab.tools.erase', undefined, 'en'));
    expect(htmlEn).toContain(t('lab.tools.trash', undefined, 'en'));
  });

  it('F3-T1-4: clicking erase sets activeTool="erase" and moves aria-pressed="true" exclusively to erase', async () => {
    mounted = await mountMiniDom(React.createElement(LabToolbar, { onOpenHints: () => {} }));
    const buttons = mounted.queryAll('button');
    const eraseBtn = buttons.find((b) => identifyToolId(b, 'fr') === 'erase');
    expect(eraseBtn).toBeDefined();

    await clickElement(eraseBtn!);
    expect(useGameStore.getState().activeTool).toBe('erase');

    const group1Buttons = mounted.queryAll('[role="group"] button[aria-pressed="true"]');
    expect(group1Buttons.length).toBe(1);
    expect(identifyToolId(group1Buttons[0], 'fr')).toBe('erase');
  });

  it('F3-T1-5: clicking trash clears workbench nodes/edges and announces empty status', async () => {
    useGameStore.getState().addAtomAtPosition(1, [0, 0, 0]);
    expect(useGameStore.getState().nodes.length).toBe(1);

    mounted = await mountMiniDom(React.createElement(LabToolbar, { onOpenHints: () => {} }));
    const trashBtn = mounted.queryAll('button').find((b) => identifyToolId(b, 'fr') === 'trash');
    expect(trashBtn).toBeDefined();

    await clickElement(trashBtn!);
    expect(useGameStore.getState().nodes).toEqual([]);
    expect(useGameStore.getState().edges).toEqual([]);
    const status = mounted.query('[role="status"]');
    expect(status?.textContent.trim().length).toBeGreaterThan(0);
  });

  it('F3-T2-1: mobile/desktop swap holds identically in English (locale="en")', async () => {
    useGameStore.getState().setLocale('en');
    const mobileSeq = await getToolSequence('mobile', 'en');
    const desktopSeq = await getToolSequence('desktop', 'en');

    expect(desktopSeq).toEqual(['place', 'move', 'link', 'erase', 'fillH', 'undo', 'trash', 'recenter']);
    const mErase = mobileSeq.indexOf('erase');
    const mTrash = mobileSeq.indexOf('trash');
    expect(mTrash).toBeLessThan(mErase);

    const swappedBack = mobileSeq.slice();
    swappedBack[mErase] = 'trash';
    swappedBack[mTrash] = 'erase';
    expect(swappedBack).toEqual(desktopSeq);
  });

  it('F3-T2-2: mobile/desktop swap holds when Period >= 3 (ionic charge buttons unlocked)', async () => {
    useGameStore.setState({ unlockedAtoms: [1, 2, 6, 8, 10] });
    const mobileSeq = await getToolSequence('mobile', 'fr');
    const desktopSeq = await getToolSequence('desktop', 'fr');

    expect(desktopSeq).toEqual(['place', 'move', 'link', 'erase', 'fillH', 'undo', 'trash', 'recenter']);
    expect(mobileSeq.indexOf('trash')).toBeLessThan(mobileSeq.indexOf('erase'));
  });

  it('F3-T2-3: toolbar wraps controls with role="toolbar" and uses aria-disabled="true" (not disabled) on empty trash', async () => {
    mounted = await mountMiniDom(React.createElement(LabToolbar, { onOpenHints: () => {} }));
    const toolbar = mounted.query('[role="toolbar"]');
    expect(toolbar).not.toBeNull();
    expect(toolbar!.getAttribute('aria-label')).toBeTruthy();

    const trashBtns = mounted.queryAll('button').filter((b) => identifyToolId(b, 'fr') === 'trash');
    expect(trashBtns.length).toBeGreaterThanOrEqual(1);
    for (const btn of trashBtns) {
      expect(btn.getAttribute('aria-disabled')).toBe('true');
      expect(btn.hasAttribute('disabled')).toBe(false);
    }
  });

  it('F3-T2-4: clicking trash when empty is a no-op; clicking trash when nodes=[] and charge!==0 resets charge to 0', async () => {
    mounted = await mountMiniDom(React.createElement(LabToolbar, { onOpenHints: () => {} }));
    const trashBtn = mounted.queryAll('button').find((b) => identifyToolId(b, 'fr') === 'trash')!;
    await clickElement(trashBtn);
    expect(useGameStore.getState().history.length).toBe(0);

    useGameStore.setState({ unlockedAtoms: [1, 2, 10], charge: -1, nodes: [] });
    await mounted.rerender(React.createElement(LabToolbar, { onOpenHints: () => {} }));
    const activeTrash = mounted.queryAll('button').find((b) => identifyToolId(b, 'fr') === 'trash')!;
    expect(activeTrash.getAttribute('aria-disabled')).toBe('false');
    await clickElement(activeTrash);
    expect(useGameStore.getState().charge).toBe(0);
  });

  it('F3-T2-5: Toolbar roving-tabindex keyboard nav handles ArrowRight, ArrowLeft, Home, End across buttons', async () => {
    mounted = await mountMiniDom(React.createElement(LabToolbar, { onOpenHints: () => {} }));
    const visibleButtons = mounted.queryAll('[role="toolbar"] button:not([hidden])');
    expect(visibleButtons.length).toBeGreaterThan(2);

    visibleButtons[0].focus();
    expect(mounted.document.activeElement).toBe(visibleButtons[0]);

    await dispatchKeyDown(visibleButtons[0], 'ArrowRight');
    expect(mounted.document.activeElement).toBe(visibleButtons[1]);

    await dispatchKeyDown(visibleButtons[1], 'ArrowLeft');
    expect(mounted.document.activeElement).toBe(visibleButtons[0]);

    await dispatchKeyDown(visibleButtons[0], 'End');
    expect(mounted.document.activeElement).toBe(visibleButtons[visibleButtons.length - 1]);

    await dispatchKeyDown(visibleButtons[visibleButtons.length - 1], 'Home');
    expect(mounted.document.activeElement).toBe(visibleButtons[0]);
  });
});

describe('R2 — F4: Onboarding Start Modal Initial Display', () => {
  let mounted: MountedMiniDom | null = null;

  beforeEach(() => {
    resetStore('fr');
  });

  afterEach(async () => {
    if (mounted) {
      await mounted.unmount();
      mounted = null;
    }
  });

  it('F4-T1-1: fresh store and resetAllProgress() both have hasChosenDifficulty === false', () => {
    expect(useGameStore.getState().hasChosenDifficulty).toBe(false);
    useGameStore.getState().chooseDifficulty('strict');
    expect(useGameStore.getState().hasChosenDifficulty).toBe(true);
    useGameStore.getState().resetAllProgress();
    expect(useGameStore.getState().hasChosenDifficulty).toBe(false);
  });

  it('F4-T1-2: mounting OnboardingModal when hasChosenDifficulty === false opens <dialog> modally', async () => {
    mounted = await mountMiniDom(React.createElement(OnboardingModal));
    const dialog = mounted.query('dialog');
    expect(dialog).not.toBeNull();
    expect(dialog!.open).toBe(true);
  });

  it('F4-T1-3: OnboardingModal renders both Simplified & Strict options and start CTA in FR and EN', async () => {
    mounted = await mountMiniDom(React.createElement(OnboardingModal));
    const textFr = mounted.text();
    expect(textFr).toContain('Mode Découverte (Simplifié)');
    expect(textFr).toContain('Mode Chimiste (Strict)');
    expect(textFr).toContain('Entrer au laboratoire');

    useGameStore.getState().setLocale('en');
    await mounted.rerender(React.createElement(OnboardingModal));
    const textEn = mounted.text();
    expect(textEn).toContain('Discovery Mode (Simplified)');
    expect(textEn).toContain('Chemist Mode (Strict)');
    expect(textEn).toContain('Enter the lab');
  });

  it('F4-T1-4: clicking start CTA sets hasChosenDifficulty=true, difficultyMode="simplified", and closes dialog', async () => {
    mounted = await mountMiniDom(React.createElement(OnboardingModal));
    const startBtn = mounted
      .queryAll('button')
      .find((b) => b.textContent.includes('Entrer au laboratoire'));
    expect(startBtn).toBeDefined();

    await clickElement(startBtn!);
    expect(useGameStore.getState().hasChosenDifficulty).toBe(true);
    expect(useGameStore.getState().difficultyMode).toBe('simplified');
    expect(mounted.query('dialog')!.open).toBe(false);
  });

  it('F4-T1-5: selecting Strict card switches aria-pressed and submitting sets difficultyMode="strict" and closes dialog', async () => {
    mounted = await mountMiniDom(React.createElement(OnboardingModal));
    const strictBtn = mounted
      .queryAll('button')
      .find((b) => b.textContent.includes('Mode Chimiste (Strict)'));
    expect(strictBtn).toBeDefined();

    await clickElement(strictBtn!);
    expect(strictBtn!.getAttribute('aria-pressed')).toBe('true');

    const startBtn = mounted
      .queryAll('button')
      .find((b) => b.textContent.includes('Entrer au laboratoire'));
    await clickElement(startBtn!);
    expect(useGameStore.getState().hasChosenDifficulty).toBe(true);
    expect(useGameStore.getState().difficultyMode).toBe('strict');
    expect(mounted.query('dialog')!.open).toBe(false);
  });

  it('F4-T2-1: mounting full <App /> on initial session opens onboarding <dialog> without crashing', async () => {
    mounted = await mountMiniDom(React.createElement(App));
    const openDialogs = mounted.queryAll('dialog[open]');
    expect(openDialogs.length).toBe(1);
    expect(openDialogs[0].textContent).toContain('Entrer au laboratoire');
  });

  it('F4-T2-2: mounting OnboardingModal when hasChosenDifficulty === true keeps <dialog> closed', async () => {
    useGameStore.setState({ hasChosenDifficulty: true });
    mounted = await mountMiniDom(React.createElement(OnboardingModal));
    const dialog = mounted.query('dialog');
    expect(dialog).not.toBeNull();
    expect(dialog!.open).toBe(false);
  });

  it('F4-T2-3: cancel event (Escape) on non-dismissible onboarding dialog calls preventDefault and keeps hasChosenDifficulty=false', async () => {
    mounted = await mountMiniDom(React.createElement(OnboardingModal));
    const dialog = mounted.query('dialog')!;
    const ev = await dispatchCancelEvent(dialog);
    expect(ev.defaultPrevented).toBe(true);
    expect(useGameStore.getState().hasChosenDifficulty).toBe(false);
  });

  it('F4-T2-4: resetAllProgress() after choosing difficulty re-opens OnboardingModal', async () => {
    mounted = await mountMiniDom(React.createElement(OnboardingModal));
    useGameStore.getState().chooseDifficulty('strict');
    await mounted.rerender(React.createElement(OnboardingModal));
    expect(mounted.query('dialog')!.open).toBe(false);

    useGameStore.getState().resetAllProgress();
    await mounted.rerender(React.createElement(OnboardingModal));
    expect(useGameStore.getState().hasChosenDifficulty).toBe(false);
    expect(mounted.query('dialog')!.open).toBe(true);
  });

  it('F4-T2-5: importSaveData with hasChosenDifficulty=false opens modal and renders <h1> referenced by aria-labelledby', async () => {
    useGameStore.getState().importSaveData(
      JSON.stringify({ unlockedAtoms: [1], hasChosenDifficulty: false })
    );
    mounted = await mountMiniDom(React.createElement(OnboardingModal));
    const dialog = mounted.query('dialog')!;
    expect(dialog.open).toBe(true);

    const labelledBy = dialog.getAttribute('aria-labelledby');
    expect(labelledBy).toBeTruthy();
    const heading = mounted.query(`#${labelledBy}`);
    expect(heading).not.toBeNull();
    expect(heading!.tagName).toBe('H1');
    expect(heading!.textContent.trim().length).toBeGreaterThan(0);

    useGameStore.getState().importSaveData(
      JSON.stringify({ unlockedAtoms: [1], hasChosenDifficulty: true })
    );
    await mounted.rerender(React.createElement(OnboardingModal));
    expect(mounted.query('dialog')!.open).toBe(false);
  });
});

describe('R2 — F5: Clean FR/EN Input Placeholders & Preserved Mission Texts', () => {
  let mounted: MountedMiniDom | null = null;

  beforeEach(() => {
    resetStore('fr');
  });

  afterEach(async () => {
    if (mounted) {
      await mounted.unmount();
      mounted = null;
    }
  });

  it('F5-T1-1: fr.json placeholder keys contain zero ex:/e.g./par exemple hints', () => {
    const entries = collectPlaceholderKeys(frJson as Record<string, unknown>);
    expect(entries.length).toBeGreaterThanOrEqual(2);
    for (const { key, value } of entries) {
      expect(value, `FR key ${key}`).not.toMatch(FORBIDDEN_EXAMPLE_RE);
    }
  });

  it('F5-T1-2: en.json placeholder keys contain zero e.g./ex:/for example hints', () => {
    const entries = collectPlaceholderKeys(enJson as Record<string, unknown>);
    expect(entries.length).toBeGreaterThanOrEqual(2);
    for (const { key, value } of entries) {
      expect(value, `EN key ${key}`).not.toMatch(FORBIDDEN_EXAMPLE_RE);
    }
  });

  it('F5-T1-3: rendered <input placeholder> attributes in AtomDock, CodexView, Quiz3DModal (FR) have zero example hints', async () => {
    useGameStore.setState({ locale: 'fr', unlockedAtoms: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] });
    const Quiz3DModal = await loadQuiz3DModal();
    const html = [
      renderToStaticMarkup(React.createElement(AtomDock, { onDragAtomChange: () => {} })),
      renderToStaticMarkup(React.createElement(CodexView)),
      Quiz3DModal ? renderToStaticMarkup(React.createElement(Quiz3DModal, { open: true, onClose: () => {} })) : '',
    ].join('\n');

    const placeholders = Array.from(html.matchAll(/<input[^>]*placeholder="([^"]*)"/gi)).map((m) => m[1]);
    expect(placeholders.length).toBeGreaterThanOrEqual(2);
    for (const ph of placeholders) {
      expect(ph).not.toMatch(FORBIDDEN_EXAMPLE_RE);
    }
  });

  it('F5-T1-4: rendered <input placeholder> attributes in AtomDock, CodexView, Quiz3DModal (EN) have zero example hints', async () => {
    useGameStore.getState().setLocale('en');
    useGameStore.setState({ unlockedAtoms: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] });
    const Quiz3DModal = await loadQuiz3DModal();
    const html = [
      renderToStaticMarkup(React.createElement(AtomDock, { onDragAtomChange: () => {} })),
      renderToStaticMarkup(React.createElement(CodexView)),
      Quiz3DModal ? renderToStaticMarkup(React.createElement(Quiz3DModal, { open: true, onClose: () => {} })) : '',
    ].join('\n');

    const placeholders = Array.from(html.matchAll(/<input[^>]*placeholder="([^"]*)"/gi)).map((m) => m[1]);
    expect(placeholders.length).toBeGreaterThanOrEqual(2);
    for (const ph of placeholders) {
      expect(ph).not.toMatch(FORBIDDEN_EXAMPLE_RE);
    }
  });

  it('F5-T1-5: MISSIONS pedagogical example texts (unlock-z17, unlock-z16, unlock-z15) still preserve (ex: ...)', () => {
    for (const id of ['unlock-z17', 'unlock-z16', 'unlock-z15']) {
      const m = MISSIONS.find((x) => x.id === id);
      expect(m, `Missing mission ${id}`).toBeDefined();
      const text = getMissionText(m!, 'fr');
      expect(text.description).toMatch(/\(ex\s*:/i);
    }
  });

  it('F5-T2-1: all *placeholder* keys exist symmetrically in fr.json & en.json and pass forbidden regex', () => {
    const frEntries = collectPlaceholderKeys(frJson as Record<string, unknown>);
    const enEntries = collectPlaceholderKeys(enJson as Record<string, unknown>);
    expect(frEntries.map((e) => e.key).sort()).toEqual(enEntries.map((e) => e.key).sort());
    for (const entry of [...frEntries, ...enEntries]) {
      expect(entry.value.trim().length).toBeGreaterThan(0);
      expect(entry.value).not.toMatch(FORBIDDEN_EXAMPLE_RE);
    }
  });

  it('F5-T2-2: non-placeholder UI helper texts (startHint, difficulty.intro) remain preserved', () => {
    expect(t('lab.status.startHint', undefined, 'fr')).toContain('H₂');
    expect(t('lab.status.startHint', undefined, 'en')).toContain('H₂');
    expect(t('difficulty.intro', undefined, 'fr')).toContain('(H)');
    expect(t('difficulty.intro', undefined, 'en')).toContain('(H)');
  });

  it('F5-T2-3: mounting App across all 4 activeViews & open modals in FR and EN yields zero dirty input placeholders', async () => {
    const Quiz3DModal = await loadQuiz3DModal();
    for (const loc of ['fr', 'en'] as const) {
      useGameStore.getState().setLocale(loc);
      useGameStore.setState({
        hasChosenDifficulty: true,
        unlockedAtoms: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      });

      for (const view of ['lab', 'periodic', 'codex', 'missions'] as const) {
        useGameStore.setState({ activeView: view });
        mounted = await mountMiniDom(React.createElement(App));
        const inputs = mounted.queryAll('input');
        for (const inp of inputs) {
          const ph = inp.getAttribute('placeholder');
          if (ph !== null) {
            expect(ph, `View ${view} (${loc})`).not.toMatch(FORBIDDEN_EXAMPLE_RE);
          }
        }
        await mounted.unmount();
        mounted = null;
      }

      const modals = [
        React.createElement(SettingsModal, { open: true, onClose: () => {} }),
        React.createElement(HintPopover, { open: true, onClose: () => {} }),
        React.createElement(DailyMoleculeModal, { open: true, onClose: () => {} }),
        ...(Quiz3DModal ? [React.createElement(Quiz3DModal, { open: true, onClose: () => {} })] : []),
      ];
      for (const modalEl of modals) {
        mounted = await mountMiniDom(modalEl);
        for (const inp of mounted.queryAll('input')) {
          const ph = inp.getAttribute('placeholder');
          if (ph !== null) {
            expect(ph).not.toMatch(FORBIDDEN_EXAMPLE_RE);
          }
        }
        await mounted.unmount();
        mounted = null;
      }
    }
  });

  it('F5-T2-4: cleaned placeholders retain meaningful text (>=3 chars) and no dangling empty parens', () => {
    const all = [
      ...collectPlaceholderKeys(frJson as Record<string, unknown>),
      ...collectPlaceholderKeys(enJson as Record<string, unknown>),
    ];
    for (const { key, value } of all) {
      expect(value.trim().length, key).toBeGreaterThanOrEqual(3);
      expect(value, key).not.toMatch(/\(\s*\)/);
      expect(value, key).not.toMatch(FORBIDDEN_EXAMPLE_RE);
    }
  });

  it('F5-T2-5: getMissionText(m, "en") produces clean English text for all 117 missions without unresolved tokens', () => {
    for (const m of MISSIONS) {
      const { title, description } = getMissionText(m, 'en');
      expect(title.trim().length).toBeGreaterThan(0);
      expect(description.trim().length).toBeGreaterThan(0);
      expect(title).not.toContain('undefined');
      expect(description).not.toContain('undefined');
      expect(description).not.toMatch(/\{[a-zA-Z0-9_]+\}/);
    }
  });
});
