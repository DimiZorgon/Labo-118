import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MISSIONS } from '../../data/missions';
import { MOLECULES } from '../../data/molecules';
import { computeCurrentPeriod, isMoleculeCraftable } from '../../engine/progression';
import en from '../../i18n/en.json';
import fr from '../../i18n/fr.json';
import { useGameStore } from '../../store/useGameStore';
import type { UserDiscoveryRecord } from '../../types/chemistry';
import { LabToolbar } from '../lab3d/LabToolbar';
import { OnboardingModal } from '../modals/OnboardingModal';
import { CodexView, computeCodexAtomStats } from '../views/CodexView';

vi.mock('../../store/useGameStore', async () => {
  const actual = await vi.importActual<typeof import('../../store/useGameStore')>(
    '../../store/useGameStore'
  );
  const wrapped = ((selector?: (s: ReturnType<typeof actual.useGameStore.getState>) => unknown) => {
    const state = actual.useGameStore.getState();
    return selector ? selector(state) : state;
  }) as typeof actual.useGameStore;
  Object.assign(wrapped, actual.useGameStore);
  return { ...actual, useGameStore: wrapped };
});

function collectPlaceholderStrings(obj: unknown, prefix = ''): Array<{ key: string; value: string }> {
  if (!obj || typeof obj !== 'object') return [];
  const results: Array<{ key: string; value: string }> = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string' && k.toLowerCase().includes('placeholder')) {
      results.push({ key: path, value: v });
    } else if (v && typeof v === 'object') {
      results.push(...collectPlaceholderStrings(v, path));
    }
  }
  return results;
}

function makeDiscovery(moleculeId: string): UserDiscoveryRecord {
  return {
    moleculeId,
    discoveredAt: '2026-01-01T00:00:00.000Z',
    discoveredVia: 'sandbox',
  };
}

describe('R2 & R3 UI/i18n Requirements', () => {
  const originalWindow = globalThis.window;

  beforeEach(() => {
    useGameStore.getState().setLocale('fr');
    useGameStore.getState().resetAllProgress();
  });

  afterEach(() => {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      Object.defineProperty(globalThis, 'window', {
        value: originalWindow,
        configurable: true,
        writable: true,
      });
    }
  });

  describe('R2.3 — Input placeholder cleanup', () => {
    it('removes example mentions (ex:/e.g.) from all FR and EN input placeholders', () => {
      const frPlaceholders = collectPlaceholderStrings(fr);
      const enPlaceholders = collectPlaceholderStrings(en);

      expect(frPlaceholders.length).toBeGreaterThanOrEqual(3);
      expect(enPlaceholders.length).toBeGreaterThanOrEqual(3);

      const examplePattern = /\b(ex|e\.g)\s*[:.]/i;
      for (const entry of [...frPlaceholders, ...enPlaceholders]) {
        expect(entry.value, `Placeholder ${entry.key} still contains example mention`).not.toMatch(
          examplePattern
        );
      }
    });

    it('preserves non-placeholder example mentions in mission descriptions', () => {
      const missionIds = ['unlock-z17', 'unlock-z16', 'unlock-z15'];
      for (const id of missionIds) {
        const mission = MISSIONS.find((m) => m.id === id);
        expect(mission).toBeDefined();
        expect(mission!.description_fr).toMatch(/ex:/i);
      }
    });
  });

  describe('R2.2 — Start modal (OnboardingModal)', () => {
    it('renders open dialog when hasChosenDifficulty is false and closed when true', () => {
      expect(useGameStore.getState().hasChosenDifficulty).toBe(false);

      const openHtml = renderToStaticMarkup(<OnboardingModal />);
      expect(openHtml).toContain('<dialog');
      expect(openHtml).toContain('data-open="true"');
      expect(openHtml).toContain(fr.difficulty.title);
      expect(openHtml).toContain(fr.difficulty.start);

      useGameStore.getState().chooseDifficulty('simplified');
      expect(useGameStore.getState().hasChosenDifficulty).toBe(true);

      const closedHtml = renderToStaticMarkup(<OnboardingModal />);
      expect(closedHtml).toContain('data-open="false"');
    });
  });

  describe('R2.1 — Mobile toolbar swap (erase & trash)', () => {
    it('renders only one trash button on mobile, immediately after Link', () => {
      Object.defineProperty(globalThis, 'window', {
        value: { innerWidth: 375, innerHeight: 812 },
        configurable: true,
        writable: true,
      });

      const html = renderToStaticMarkup(<LabToolbar onOpenHints={() => {}} />);
      const group1 = html.match(/aria-label="Outils d’édition"[\s\S]*?<\/div>/)?.[0] ?? '';

      expect(html.match(/aria-label="Vider le plateau"/g)).toHaveLength(1);
      expect(group1.indexOf('aria-label="Vider le plateau"')).toBeGreaterThan(
        group1.indexOf('aria-label="Lier"')
      );
    });

    it('renders only one trash button visible on desktop', () => {
      const html = renderToStaticMarkup(<LabToolbar onOpenHints={() => {}} />);
      const desktopTrashButtons = [
        ...html.matchAll(/<button\b[^>]*aria-label="Vider le plateau"[^>]*>/g),
      ].filter(([button]) => button.includes('sm:inline-flex'));

      expect(desktopTrashButtons).toHaveLength(1);
    });

    it('swaps erase and trash between Group 1 and Group 2 on < sm in responsive toolbar', () => {
      const html = renderToStaticMarkup(<LabToolbar onOpenHints={() => {}} />);

      const group1Match = html.match(/aria-label="Outils d’édition"[\s\S]*?<\/div>/);
      const group2Match = html.match(/aria-label="Actions rapides"[\s\S]*?<\/div>/);
      expect(group1Match).not.toBeNull();
      expect(group2Match).not.toBeNull();

      const group1 = group1Match![0];
      const group2 = group2Match![0];

      // Group 1: erase visible sm+, trash visible < sm
      expect(group1).toMatch(/aria-label="Gomme"[^>]*class="[^"]*hidden[^"]*sm:inline-flex/);
      expect(group1).toMatch(/aria-label="Vider le plateau"[^>]*class="[^"]*inline-flex[^"]*sm:hidden/);

      // Group 2: trash visible sm+, erase visible < sm
      expect(group2).toMatch(/aria-label="Vider le plateau"[^>]*class="[^"]*hidden[^"]*sm:inline-flex/);
      expect(group2).toMatch(/aria-label="Gomme"[^>]*class="[^"]*inline-flex[^"]*sm:hidden/);
    });

    it('puts trash in Group 1 on mobile phone viewport (< 640px) and keeps erase on tablet (>= 640px)', () => {
      Object.defineProperty(globalThis, 'window', {
        value: { innerWidth: 375, innerHeight: 812 },
        configurable: true,
        writable: true,
      });
      const phoneHtml = renderToStaticMarkup(<LabToolbar onOpenHints={() => {}} />);
      const phoneGroup1 = phoneHtml.match(/aria-label="Outils d’édition"[\s\S]*?<\/div>/)?.[0] ?? '';
      expect(phoneGroup1).toContain('aria-label="Vider le plateau"');
      expect(phoneGroup1).not.toContain('aria-label="Gomme"');

      Object.defineProperty(globalThis, 'window', {
        value: { innerWidth: 768, innerHeight: 900 },
        configurable: true,
        writable: true,
      });
      const tabletHtml = renderToStaticMarkup(<LabToolbar onOpenHints={() => {}} />);
      const tabletGroup1 = tabletHtml.match(/aria-label="Outils d’édition"[\s\S]*?<\/div>/)?.[0] ?? '';
      expect(tabletGroup1).toContain('aria-label="Gomme"');
      expect(tabletGroup1).not.toContain('aria-label="Vider le plateau"');
    });
  });

  describe('R3 — Molecule Codex improvements', () => {
    it('hides discovered molecules by default and reveals them when showDiscovered is enabled', () => {
      useGameStore.setState({
        unlockedAtoms: [1, 2, 6, 8],
        discoveredMolecules: {
          h2: makeDiscovery('h2'),
          h2o: makeDiscovery('h2o'),
        },
      });

      const defaultHtml = renderToStaticMarkup(<CodexView />);
      expect(defaultHtml).toContain(fr.codex.showDiscovered);
      expect(defaultHtml).toContain(fr.codex.hideIsomerFamilies);
      expect(defaultHtml).toContain('aria-pressed="false"');
      expect(defaultHtml).not.toContain('Dihydrogène');
      expect(defaultHtml).not.toContain('>Eau<');

      const revealedHtml = renderToStaticMarkup(<CodexView initialShowDiscovered={true} />);
      expect(revealedHtml).toContain(fr.codex.hideDiscovered);
      expect(revealedHtml).toContain('aria-pressed="true"');
      expect(revealedHtml).toContain('Dihydrogène');
    });

    it('renders all isomer family <details> accordions closed by default even when an isomer is discovered', () => {
      const isomerMol = MOLECULES.find((m) => Boolean(m.isomer_group_key));
      expect(isomerMol).toBeDefined();

      useGameStore.setState({
        unlockedAtoms: [1, 2, 6, 8],
        discoveredMolecules: {
          [isomerMol!.id]: makeDiscovery(isomerMol!.id),
        },
      });

      const htmlDefault = renderToStaticMarkup(<CodexView />);
      expect(htmlDefault).toContain('<details class="neo-accordion"');
      expect(htmlDefault).not.toMatch(/<details\b[^>]*\bopen\b/);

      const htmlShown = renderToStaticMarkup(<CodexView initialShowDiscovered={true} />);
      expect(htmlShown).toContain('<details class="neo-accordion"');
      expect(htmlShown).not.toMatch(/<details\b[^>]*\bopen\b/);
    });

    it('computes and displays exact created and missing craftable counts when an atom is selected', () => {
      const unlocked = [1, 2, 8];
      const discovered = {
        h2: makeDiscovery('h2'),
        o2: makeDiscovery('o2'),
      };
      useGameStore.setState({
        unlockedAtoms: unlocked,
        discoveredMolecules: discovered,
      });

      const unlockedSet = new Set(unlocked);
      const discoveredSet = new Set(Object.keys(discovered));
      const period = computeCurrentPeriod(unlockedSet);

      const expectedCreated = MOLECULES.filter(
        (m) => (m.atom_composition[8] ?? 0) > 0 && discoveredSet.has(m.id)
      ).length;
      const expectedMissingCraftable = MOLECULES.filter(
        (m) =>
          (m.atom_composition[8] ?? 0) > 0 &&
          !discoveredSet.has(m.id) &&
          isMoleculeCraftable(m, unlockedSet, period)
      ).length;

      expect(expectedCreated).toBe(1);
      expect(expectedMissingCraftable).toBeGreaterThan(0);

      const stats = computeCodexAtomStats(8, discoveredSet, unlockedSet, period);
      expect(stats).not.toBeNull();
      expect(stats!.createdCount).toBe(expectedCreated);
      expect(stats!.missingCraftableCount).toBe(expectedMissingCraftable);

      const frHtml = renderToStaticMarkup(<CodexView initialAtomFilterZ={8} />);
      expect(frHtml).toContain('data-testid="codex-atom-stats"');
      expect(frHtml).toContain(`${expectedCreated} molécule(s) créée(s)`);
      expect(frHtml).toContain(`${expectedMissingCraftable} manquante(s) réalisable(s)`);

      useGameStore.getState().setLocale('en');
      const enHtml = renderToStaticMarkup(<CodexView initialAtomFilterZ={8} />);
      expect(enHtml).toContain(`${expectedCreated} molecule(s) created`);
      expect(enHtml).toContain(`${expectedMissingCraftable} missing craftable`);
    });
  });
});
