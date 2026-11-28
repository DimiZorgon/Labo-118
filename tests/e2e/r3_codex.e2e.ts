import React from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CodexView } from '../../src/components/views/CodexView';
import { MOLECULES, MOLECULE_BY_ID } from '../../src/data/molecules';
import { computeCurrentPeriod, isMoleculeCraftable } from '../../src/engine/progression';
import { t } from '../../src/i18n';
import { useGameStore } from '../../src/store/useGameStore';
import type { UserDiscoveryRecord } from '../../src/types/chemistry';
import {
  changeInputOrSelect,
  clickElement,
  mountMiniDom,
  type MiniNode,
  type MountedMiniDom,
} from './helpers/miniDom';
import { resetStore } from './helpers/storeHelper';

function makeDiscoveredMap(ids: string[]): Record<string, UserDiscoveryRecord> {
  const out: Record<string, UserDiscoveryRecord> = {};
  for (const id of ids) {
    out[id] = {
      moleculeId: id,
      discoveredAt: '2026-06-15T12:00:00.000Z',
      discoveredVia: 'sandbox',
    };
  }
  return out;
}

function getMoleculeCardButtons(root: MiniNode): MiniNode[] {
  return root
    .queryAll('button')
    .filter((btn) => {
      let p = btn.parentElement;
      while (p) {
        if (p.tagName === 'DETAILS') return true;
        if (
          p.tagName === 'SECTION' &&
          p.getAttribute('aria-labelledby') === 'codex-singles-heading'
        ) {
          return true;
        }
        p = p.parentElement;
      }
      return false;
    });
}

function findShowDiscoveredToggle(mounted: MountedMiniDom): MiniNode | null {
  const categoryLabels = new Set([
    t('codex.filterAll', undefined, 'fr'),
    t('codex.filterDiscovered', undefined, 'fr'),
    t('codex.filterIons', undefined, 'fr'),
    t('codex.filterIsomers', undefined, 'fr'),
    t('codex.filterRings', undefined, 'fr'),
    t('codex.filterAll', undefined, 'en'),
    t('codex.filterDiscovered', undefined, 'en'),
    t('codex.filterIons', undefined, 'en'),
    t('codex.filterIsomers', undefined, 'en'),
    t('codex.filterRings', undefined, 'en'),
  ]);

  const buttons = mounted.queryAll('button').filter((b) => {
    let p = b.parentElement;
    while (p) {
      if (p.tagName === 'DETAILS' || p.tagName === 'DIALOG') return false;
      if (
        p.tagName === 'SECTION' &&
        p.getAttribute('aria-labelledby') === 'codex-singles-heading'
      ) {
        return false;
      }
      p = p.parentElement;
    }
    return !categoryLabels.has(b.textContent.trim());
  });

  // Match toggle button by accessible text / label / title
  const match = buttons.find((b) => {
    const label = `${b.textContent} ${b.getAttribute('aria-label') ?? ''} ${b.getAttribute('title') ?? ''}`;
    return /(afficher|masquer|cacher|voir|show|hide|inclure|include).*(d[ée]couvert|trouv[ée]|discover|found)|d[ée]j[àa]\s*trouv[ée]|already\s*found/i.test(
      label
    );
  });
  return match ?? null;
}

function getAtomSummaryRegionText(mounted: MountedMiniDom): string {
  const cloneParts: string[] = [];
  const skipTags = new Set(['SELECT', 'OPTION', 'BUTTON', 'INPUT', 'LABEL', 'H1', 'SECTION', 'DETAILS', 'DIALOG']);
  const walk = (node: MiniNode) => {
    if (node.nodeType === 1) {
      if (skipTags.has(node.tagName)) return;
      // Skip the global subtitle `<p>{found} / {total} ...`
      if (
        node.tagName === 'P' &&
        /\d+\s*\/\s*\d+/.test(node.textContent) &&
        /(mol[ée]cules d[ée]couvertes|molecules discovered)/i.test(node.textContent)
      ) {
        return;
      }
      // Skip empty-state container
      if (
        node.textContent.trim() === t('codex.empty', undefined, 'fr') ||
        node.textContent.trim() === t('codex.empty', undefined, 'en')
      ) {
        return;
      }
      for (const child of node.childNodes) {
        walk(child);
      }
    } else if (node.nodeType === 3) {
      const txt = node.nodeValue.trim();
      if (txt) cloneParts.push(txt);
    }
  };
  walk(mounted.container);
  return cloneParts.join(' ');
}

function computeExpectedAtomStats(
  atomZ: number,
  unlockedAtoms: number[],
  discoveredMap: Record<string, UserDiscoveryRecord>
): { discovered: number; craftableMissing: number } {
  const unlockedSet = new Set(unlockedAtoms);
  const currentPeriod = computeCurrentPeriod(unlockedSet);
  const discoveredSet = new Set(Object.keys(discoveredMap));
  let discovered = 0;
  let craftableMissing = 0;
  for (const mol of MOLECULES) {
    if (!((mol.atom_composition[atomZ] ?? 0) > 0)) continue;
    if (discoveredSet.has(mol.id)) {
      discovered++;
    } else if (isMoleculeCraftable(mol, unlockedSet, currentPeriod)) {
      craftableMissing++;
    }
  }
  return { discovered, craftableMissing };
}

describe('R3 — F6: Codex Hides Discovered Molecules by Default + Toggle Filter', () => {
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

  it('F6-T1-1: hides discovered molecule cards (Dihydrogène, Eau) by default while showing undiscovered (???)', async () => {
    useGameStore.setState({ discoveredMolecules: makeDiscoveredMap(['h2', 'h2o']) });
    mounted = await mountMiniDom(React.createElement(CodexView));

    const cards = getMoleculeCardButtons(mounted.container);
    const cardTexts = cards.map((c) => c.textContent);
    expect(cardTexts.some((txt) => txt.includes('Dihydrogène'))).toBe(false);
    expect(cardTexts.some((txt) => txt.includes('Eau'))).toBe(false);
    expect(cardTexts.some((txt) => txt.includes('???'))).toBe(true);
  });

  it('F6-T1-2: clicking the show-discovered toggle reveals Dihydrogène and Eau cards with formulas', async () => {
    useGameStore.setState({ discoveredMolecules: makeDiscoveredMap(['h2', 'h2o']) });
    mounted = await mountMiniDom(React.createElement(CodexView));

    const toggleBtn = findShowDiscoveredToggle(mounted);
    expect(toggleBtn).not.toBeNull();
    await clickElement(toggleBtn!);

    const cardTexts = getMoleculeCardButtons(mounted.container).map((c) => c.textContent);
    expect(cardTexts.some((txt) => txt.includes('Dihydrogène'))).toBe(true);
    expect(cardTexts.some((txt) => txt.includes('Eau'))).toBe(true);
  });

  it('F6-T1-3: clicking the show-discovered toggle a second time hides discovered molecules again', async () => {
    useGameStore.setState({ discoveredMolecules: makeDiscoveredMap(['h2', 'h2o']) });
    mounted = await mountMiniDom(React.createElement(CodexView));

    const toggleBtn = findShowDiscoveredToggle(mounted);
    expect(toggleBtn).not.toBeNull();

    await clickElement(toggleBtn!);
    expect(getMoleculeCardButtons(mounted.container).some((c) => c.textContent.includes('Eau'))).toBe(true);

    const toggleAgain = findShowDiscoveredToggle(mounted) ?? toggleBtn!;
    await clickElement(toggleAgain);
    expect(getMoleculeCardButtons(mounted.container).some((c) => c.textContent.includes('Eau'))).toBe(false);
    expect(getMoleculeCardButtons(mounted.container).some((c) => c.textContent.includes('Dihydrogène'))).toBe(false);
  });

  it('F6-T1-4: subtitle counter {found} / {total} remains accurate in both hidden-default and shown states', async () => {
    useGameStore.setState({ discoveredMolecules: makeDiscoveredMap(['h2', 'h2o']) });
    mounted = await mountMiniDom(React.createElement(CodexView));
    expect(mounted.text()).toContain(`2 / ${MOLECULES.length}`);

    const toggleBtn = findShowDiscoveredToggle(mounted);
    expect(toggleBtn).not.toBeNull();
    await clickElement(toggleBtn!);
    expect(mounted.text()).toContain(`2 / ${MOLECULES.length}`);
  });

  it('F6-T1-5: toggle filter works identically in English (hides Dihydrogen/Water by default and reveals on toggle)', async () => {
    useGameStore.getState().setLocale('en');
    useGameStore.setState({ discoveredMolecules: makeDiscoveredMap(['h2', 'h2o']) });
    mounted = await mountMiniDom(React.createElement(CodexView));

    expect(getMoleculeCardButtons(mounted.container).some((c) => c.textContent.includes('Water'))).toBe(false);
    expect(getMoleculeCardButtons(mounted.container).some((c) => c.textContent.includes('Dihydrogen'))).toBe(false);

    const toggleBtn = findShowDiscoveredToggle(mounted);
    expect(toggleBtn).not.toBeNull();
    await clickElement(toggleBtn!);

    const texts = getMoleculeCardButtons(mounted.container).map((c) => c.textContent);
    expect(texts.some((txt) => txt.includes('Water'))).toBe(true);
    expect(texts.some((txt) => txt.includes('Dihydrogen'))).toBe(true);
  });

  it('F6-T2-1: with 0 discovered molecules, Codex displays all MOLECULES.length cards and toggle does not crash', async () => {
    useGameStore.setState({ discoveredMolecules: {} });
    mounted = await mountMiniDom(React.createElement(CodexView));
    expect(getMoleculeCardButtons(mounted.container).length).toBe(MOLECULES.length);

    const toggleBtn = findShowDiscoveredToggle(mounted);
    expect(toggleBtn).not.toBeNull();
    await clickElement(toggleBtn!);
    expect(getMoleculeCardButtons(mounted.container).length).toBe(MOLECULES.length);
  });

  it('F6-T2-2: when ALL molecules are discovered and default hide-discovered is active, shows 0 cards + empty feedback until toggled on', async () => {
    const allIds = MOLECULES.map((m) => m.id);
    useGameStore.setState({ discoveredMolecules: makeDiscoveredMap(allIds) });
    mounted = await mountMiniDom(React.createElement(CodexView));

    expect(getMoleculeCardButtons(mounted.container).length).toBe(0);
    expect(mounted.text()).toContain(t('codex.empty', undefined, 'fr'));

    const toggleBtn = findShowDiscoveredToggle(mounted);
    expect(toggleBtn).not.toBeNull();
    await clickElement(toggleBtn!);
    expect(getMoleculeCardButtons(mounted.container).length).toBe(MOLECULES.length);
  });

  it('F6-T2-3: selecting "Découvertes" (filterDiscovered) displays discovered molecules without empty contradiction', async () => {
    useGameStore.setState({ discoveredMolecules: makeDiscoveredMap(['h2', 'h2o']) });
    mounted = await mountMiniDom(React.createElement(CodexView));

    const discTab = mounted
      .queryAll('button')
      .find((b) => b.textContent.trim() === t('codex.filterDiscovered', undefined, 'fr'));
    expect(discTab).toBeDefined();
    await clickElement(discTab!);

    const texts = getMoleculeCardButtons(mounted.container).map((c) => c.textContent);
    expect(texts.some((txt) => txt.includes('Dihydrogène'))).toBe(true);
    expect(texts.some((txt) => txt.includes('Eau'))).toBe(true);
    expect(texts.some((txt) => txt.includes('???'))).toBe(false);
  });

  it('F6-T2-4: combining category filter (rings) with default hide-discovered keeps discovered rings hidden until toggled visible', async () => {
    useGameStore.setState({ discoveredMolecules: makeDiscoveredMap(['cyclopropane', 'benzene']) });
    mounted = await mountMiniDom(React.createElement(CodexView));

    const ringsTab = mounted
      .queryAll('button')
      .find((b) => b.textContent.trim() === t('codex.filterRings', undefined, 'fr'));
    expect(ringsTab).toBeDefined();
    await clickElement(ringsTab!);

    expect(
      getMoleculeCardButtons(mounted.container).some((c) => c.textContent.includes('Cyclopropane'))
    ).toBe(false);

    const toggleBtn = findShowDiscoveredToggle(mounted);
    expect(toggleBtn).not.toBeNull();
    await clickElement(toggleBtn!);
    expect(
      getMoleculeCardButtons(mounted.container).some((c) => c.textContent.includes('Cyclopropane'))
    ).toBe(true);
  });

  it('F6-T2-5: searching for a discovered molecule ("Eau") reveals it once show-discovered is toggled on', async () => {
    useGameStore.setState({ discoveredMolecules: makeDiscoveredMap(['h2', 'h2o']) });
    mounted = await mountMiniDom(React.createElement(CodexView));

    const searchInput = mounted.query('#codex-search');
    expect(searchInput).not.toBeNull();
    await changeInputOrSelect(searchInput!, 'Eau');

    const toggleBtn = findShowDiscoveredToggle(mounted);
    expect(toggleBtn).not.toBeNull();
    await clickElement(toggleBtn!);

    const cards = getMoleculeCardButtons(mounted.container);
    expect(cards.some((c) => c.textContent.includes('Eau'))).toBe(true);
  });
});

describe('R3 — F7: Codex Isomer Family Accordions Closed by Default', () => {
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

  it('F7-T1-1: with 0 discovered molecules, all <details> isomer accordions lack the open attribute', async () => {
    mounted = await mountMiniDom(React.createElement(CodexView));
    const details = mounted.queryAll('details');
    expect(details.length).toBeGreaterThan(0);
    for (const d of details) {
      expect(d.hasAttribute('open')).toBe(false);
      expect(d.open).toBe(false);
    }
  });

  it('F7-T1-2: with a discovered constitutional isomer (ethanol), every <details> stays closed by default', async () => {
    useGameStore.setState({ discoveredMolecules: makeDiscoveredMap(['ethanol']) });
    mounted = await mountMiniDom(React.createElement(CodexView));
    const details = mounted.queryAll('details');
    expect(details.length).toBeGreaterThan(0);
    for (const d of details) {
      expect(d.hasAttribute('open')).toBe(false);
      expect(d.open).toBe(false);
    }
  });

  it('F7-T1-3: toggling "show discovered" on with ethanol discovered still keeps all <details> closed by default', async () => {
    useGameStore.setState({ discoveredMolecules: makeDiscoveredMap(['ethanol']) });
    mounted = await mountMiniDom(React.createElement(CodexView));

    const toggleBtn = findShowDiscoveredToggle(mounted);
    expect(toggleBtn).not.toBeNull();
    await clickElement(toggleBtn!);

    const details = mounted.queryAll('details');
    expect(details.length).toBeGreaterThan(0);
    for (const d of details) {
      expect(d.hasAttribute('open')).toBe(false);
      expect(d.open).toBe(false);
    }
  });

  it('F7-T1-4: with full isomer family discovered (ethanol + dimethyl-ether), <summary> shows formula & 2/2 ratio while <details> stays closed', async () => {
    useGameStore.setState({
      discoveredMolecules: makeDiscoveredMap(['ethanol', 'dimethyl-ether']),
    });
    mounted = await mountMiniDom(React.createElement(CodexView));

    const toggleBtn = findShowDiscoveredToggle(mounted);
    expect(toggleBtn).not.toBeNull();
    await clickElement(toggleBtn!);

    const c2h6oDetails = mounted
      .queryAll('details')
      .find((d) => d.querySelector('summary')?.textContent.includes('C2H6O'));
    expect(c2h6oDetails).toBeDefined();
    expect(c2h6oDetails!.open).toBe(false);
    expect(c2h6oDetails!.querySelector('summary')!.textContent).toContain('2 / 2');
  });

  it('F7-T1-5: filtering Codex by "isomers" tab with discovered isomers keeps <details> closed by default', async () => {
    useGameStore.setState({ discoveredMolecules: makeDiscoveredMap(['ethanol']) });
    mounted = await mountMiniDom(React.createElement(CodexView));

    const isoTab = mounted
      .queryAll('button')
      .find((b) => b.textContent.trim() === t('codex.filterIsomers', undefined, 'fr'));
    expect(isoTab).toBeDefined();
    await clickElement(isoTab!);

    const details = mounted.queryAll('details');
    expect(details.length).toBeGreaterThan(0);
    for (const d of details) {
      expect(d.open).toBe(false);
    }
  });

  it('F7-T2-1: in locale="en" with multiple discovered isomer families, 0 <details> have open attribute', async () => {
    useGameStore.getState().setLocale('en');
    const isomerFamilies = Array.from(
      new Set(MOLECULES.filter((m) => m.isomer_group_key).map((m) => m.isomer_group_key!))
    );
    expect(isomerFamilies.length).toBeGreaterThanOrEqual(2);
    const seedIds = isomerFamilies.slice(0, 2).map((k) => MOLECULES.find((m) => m.isomer_group_key === k)!.id);

    useGameStore.setState({ discoveredMolecules: makeDiscoveredMap(seedIds) });
    mounted = await mountMiniDom(React.createElement(CodexView));
    const details = mounted.queryAll('details');
    expect(details.length).toBeGreaterThan(0);
    expect(details.every((d) => !d.open && !d.hasAttribute('open'))).toBe(true);
  });

  it('F7-T2-2: filtering by atom (atomFilterZ = 6) with discovered isomers keeps matching <details> closed', async () => {
    useGameStore.setState({
      unlockedAtoms: [1, 2, 6, 8],
      discoveredMolecules: makeDiscoveredMap(['ethanol']),
    });
    mounted = await mountMiniDom(React.createElement(CodexView));

    const select = mounted.query('#codex-atom-filter')!;
    await changeInputOrSelect(select, '6');

    const details = mounted.queryAll('details');
    expect(details.length).toBeGreaterThan(0);
    for (const d of details) {
      expect(d.open).toBe(false);
    }
  });

  it('F7-T2-3: re-rendering CodexView after discovering a second isomer in the same family does not auto-open <details>', async () => {
    useGameStore.setState({ discoveredMolecules: makeDiscoveredMap(['ethanol']) });
    mounted = await mountMiniDom(React.createElement(CodexView));
    expect(mounted.queryAll('details').every((d) => !d.open)).toBe(true);

    useGameStore.setState({
      discoveredMolecules: makeDiscoveredMap(['ethanol', 'dimethyl-ether']),
    });
    await mounted.rerender(React.createElement(CodexView));
    expect(mounted.queryAll('details').every((d) => !d.open)).toBe(true);
  });

  it('F7-T2-4: every <details> has a <summary> without nested heading tags (h1-h6)', async () => {
    mounted = await mountMiniDom(React.createElement(CodexView));
    const details = mounted.queryAll('details');
    expect(details.length).toBeGreaterThan(0);
    for (const d of details) {
      const summary = d.querySelector('summary');
      expect(summary).not.toBeNull();
      expect(summary!.querySelectorAll('h1, h2, h3, h4, h5, h6').length).toBe(0);
    }
  });

  it('F7-T2-5: partially discovered isomer family with discovered molecules hidden keeps <details> closed cleanly', async () => {
    const ethanol = MOLECULE_BY_ID.get('ethanol')!;
    const groupSize = MOLECULES.filter((m) => m.isomer_group_key === ethanol.isomer_group_key).length;
    expect(groupSize).toBeGreaterThanOrEqual(2);

    useGameStore.setState({ discoveredMolecules: makeDiscoveredMap(['ethanol']) });
    mounted = await mountMiniDom(React.createElement(CodexView));

    const details = mounted.queryAll('details');
    const c2h6o = details.find((d) => d.querySelector('summary')?.textContent.includes(ethanol.isomer_group_key!));
    expect(c2h6o).toBeDefined();
    expect(c2h6o!.open).toBe(false);
    expect(getMoleculeCardButtons(c2h6o!).some((b) => b.textContent.includes('Éthanol'))).toBe(false);
  });
});

describe('R3 — F8: Codex Atom Selection Discovered & Craftable-Missing Counts', () => {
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

  it('F8-T1-1: selecting Oxygen (Z=8) with {H,He,C,O} and h2o discovered shows exact discovered (1) and craftable-missing counts', async () => {
    const unlockedAtoms = [1, 2, 6, 8];
    const discovered = makeDiscoveredMap(['h2o']);
    useGameStore.setState({ unlockedAtoms, discoveredMolecules: discovered });
    mounted = await mountMiniDom(React.createElement(CodexView));

    await changeInputOrSelect(mounted.query('#codex-atom-filter')!, '8');

    const expected = computeExpectedAtomStats(8, unlockedAtoms, discovered);
    expect(expected.discovered).toBe(1);
    expect(expected.craftableMissing).toBeGreaterThan(0);

    const summaryText = getAtomSummaryRegionText(mounted);
    expect(summaryText).toMatch(new RegExp(`\\b${expected.discovered}\\b`));
    expect(summaryText).toMatch(new RegExp(`\\b${expected.craftableMissing}\\b`));
  });

  it('F8-T1-2: selecting Carbon (Z=6) with {H,He,C,O} and h2o discovered shows 0 discovered and exact craftable-missing count', async () => {
    const unlockedAtoms = [1, 2, 6, 8];
    const discovered = makeDiscoveredMap(['h2o']);
    useGameStore.setState({ unlockedAtoms, discoveredMolecules: discovered });
    mounted = await mountMiniDom(React.createElement(CodexView));

    await changeInputOrSelect(mounted.query('#codex-atom-filter')!, '6');

    const expected = computeExpectedAtomStats(6, unlockedAtoms, discovered);
    expect(expected.discovered).toBe(0);
    expect(expected.craftableMissing).toBeGreaterThan(0);

    const summaryText = getAtomSummaryRegionText(mounted);
    expect(summaryText).toMatch(/\b0\b/);
    expect(summaryText).toMatch(new RegExp(`\\b${expected.craftableMissing}\\b`));
  });

  it('F8-T1-3: discovering co2 and ch4 while Z=6 is selected updates discovered (+2) and craftable-missing (-2)', async () => {
    const unlockedAtoms = [1, 2, 6, 8];
    useGameStore.setState({ unlockedAtoms, discoveredMolecules: {} });
    mounted = await mountMiniDom(React.createElement(CodexView));

    await changeInputOrSelect(mounted.query('#codex-atom-filter')!, '6');
    const before = computeExpectedAtomStats(6, unlockedAtoms, {});
    const beforeText = getAtomSummaryRegionText(mounted);
    expect(beforeText).toMatch(/\b0\b/);
    expect(beforeText).toMatch(new RegExp(`\\b${before.craftableMissing}\\b`));

    const nextDiscovered = makeDiscoveredMap(['co2', 'ch4']);
    useGameStore.setState({ discoveredMolecules: nextDiscovered });
    await mounted.rerender(React.createElement(CodexView));

    const after = computeExpectedAtomStats(6, unlockedAtoms, nextDiscovered);
    expect(after.discovered).toBe(2);
    expect(after.craftableMissing).toBe(before.craftableMissing - 2);

    const afterText = getAtomSummaryRegionText(mounted);
    expect(afterText).toMatch(/\b2\b/);
    expect(afterText).toMatch(new RegExp(`\\b${after.craftableMissing}\\b`));
  });

  it('F8-T1-4: unlocking Nitrogen (Z=7) while Z=6 is selected increases craftable-missing count accurately', async () => {
    const baseAtoms = [1, 2, 6, 8];
    useGameStore.setState({ unlockedAtoms: baseAtoms, discoveredMolecules: {} });
    mounted = await mountMiniDom(React.createElement(CodexView));
    await changeInputOrSelect(mounted.query('#codex-atom-filter')!, '6');

    const before = computeExpectedAtomStats(6, baseAtoms, {});
    const withNAtoms = [1, 2, 6, 7, 8];
    const after = computeExpectedAtomStats(6, withNAtoms, {});
    expect(after.craftableMissing).toBeGreaterThan(before.craftableMissing);

    useGameStore.setState({ unlockedAtoms: withNAtoms });
    await mounted.rerender(React.createElement(CodexView));

    const summaryText = getAtomSummaryRegionText(mounted);
    expect(summaryText).toMatch(new RegExp(`\\b${after.craftableMissing}\\b`));
  });

  it('F8-T1-5: atom selection counts display cleanly in both French and English locales', async () => {
    const unlockedAtoms = [1, 2, 6, 8];
    const discovered = makeDiscoveredMap(['h2o']);
    useGameStore.setState({ unlockedAtoms, discoveredMolecules: discovered });
    mounted = await mountMiniDom(React.createElement(CodexView));
    await changeInputOrSelect(mounted.query('#codex-atom-filter')!, '8');

    const expected = computeExpectedAtomStats(8, unlockedAtoms, discovered);
    const frText = getAtomSummaryRegionText(mounted);
    expect(frText).toMatch(new RegExp(`\\b${expected.discovered}\\b`));
    expect(frText).toMatch(new RegExp(`\\b${expected.craftableMissing}\\b`));

    useGameStore.getState().setLocale('en');
    await mounted.rerender(React.createElement(CodexView));
    const enText = getAtomSummaryRegionText(mounted);
    expect(enText).toMatch(new RegExp(`\\b${expected.discovered}\\b`));
    expect(enText).toMatch(new RegExp(`\\b${expected.craftableMissing}\\b`));
  });

  it('F8-T2-1: with only Hydrogen unlocked and h2 discovered, selecting H shows discovered=1 and craftableMissing=0', async () => {
    const unlockedAtoms = [1];
    const discovered = makeDiscoveredMap(['h2']);
    useGameStore.setState({ unlockedAtoms, discoveredMolecules: discovered });
    mounted = await mountMiniDom(React.createElement(CodexView));

    await changeInputOrSelect(mounted.query('#codex-atom-filter')!, '1');
    const summaryText = getAtomSummaryRegionText(mounted);
    expect(summaryText).toMatch(/\b1\b/);
    expect(summaryText).toMatch(/\b0\b/);
  });

  it('F8-T2-2: with only Hydrogen unlocked and 0 discovered, selecting H shows discovered=0 and craftableMissing=1', async () => {
    const unlockedAtoms = [1];
    useGameStore.setState({ unlockedAtoms, discoveredMolecules: {} });
    mounted = await mountMiniDom(React.createElement(CodexView));

    await changeInputOrSelect(mounted.query('#codex-atom-filter')!, '1');
    const summaryText = getAtomSummaryRegionText(mounted);
    expect(summaryText).toMatch(/\b0\b/);
    expect(summaryText).toMatch(/\b1\b/);
  });

  it('F8-T2-3: resetting #codex-atom-filter back to 0 clears atom-specific counts summary', async () => {
    useGameStore.setState({ unlockedAtoms: [1, 2, 6, 8], discoveredMolecules: makeDiscoveredMap(['h2o']) });
    mounted = await mountMiniDom(React.createElement(CodexView));

    const select = mounted.query('#codex-atom-filter')!;
    await changeInputOrSelect(select, '8');
    const withAtomText = getAtomSummaryRegionText(mounted);
    expect(withAtomText.trim().length).toBeGreaterThan(0);

    await changeInputOrSelect(select, '0');
    const resetText = getAtomSummaryRegionText(mounted);
    expect(resetText.length).toBeLessThan(withAtomText.length);
  });

  it('F8-T2-4: with default hide-discovered active, selecting O still reports accurate discoveredWithO (1, not 0)', async () => {
    const unlockedAtoms = [1, 2, 6, 8];
    const discovered = makeDiscoveredMap(['h2o']);
    useGameStore.setState({ unlockedAtoms, discoveredMolecules: discovered });
    mounted = await mountMiniDom(React.createElement(CodexView));

    await changeInputOrSelect(mounted.query('#codex-atom-filter')!, '8');
    const expected = computeExpectedAtomStats(8, unlockedAtoms, discovered);
    expect(expected.discovered).toBe(1);

    const summaryText = getAtomSummaryRegionText(mounted);
    expect(summaryText).toMatch(/\b1\b/);
    expect(summaryText).toMatch(new RegExp(`\\b${expected.craftableMissing}\\b`));
  });

  it('F8-T2-5: uncraftable molecules (including ions in P2 or solutions requiring locked atoms) are excluded from craftableMissing', async () => {
    // Only Period 2 unlocked (H, He, C, O) -> Period 3 ions (e.g. OH-) and Cl/Na solutions MUST NOT count as craftableMissing
    const unlockedAtoms = [1, 2, 6, 8];
    useGameStore.setState({ unlockedAtoms, discoveredMolecules: {} });
    mounted = await mountMiniDom(React.createElement(CodexView));

    await changeInputOrSelect(mounted.query('#codex-atom-filter')!, '8');
    const expected = computeExpectedAtomStats(8, unlockedAtoms, {});
    const totalWithO = MOLECULES.filter((m) => (m.atom_composition[8] ?? 0) > 0).length;
    expect(expected.craftableMissing).toBeLessThan(totalWithO);

    const summaryText = getAtomSummaryRegionText(mounted);
    expect(summaryText).toMatch(new RegExp(`\\b${expected.craftableMissing}\\b`));
    expect(summaryText).not.toMatch(new RegExp(`\\b${totalWithO}\\b`));
  });
});
