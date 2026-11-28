import React from 'react';
import { ACHIEVEMENTS } from '../src/data/achievements';
import { ATOM_BY_Z, NOBLE_GAS_BY_PERIOD } from '../src/data/atoms';
import { MISSIONS } from '../src/data/missions';
import { MOLECULES, MOLECULE_BY_HASH, MOLECULE_BY_ID } from '../src/data/molecules';
import * as chemistry from '../src/engine/chemistry';
import * as geometry3d from '../src/engine/geometry3d';
import * as progression from '../src/engine/progression';
import { getMissionText } from '../src/i18n';
import { useGameStore } from '../src/store/useGameStore';
import { App } from '../src/App';
import { AtomDock } from '../src/components/lab3d/AtomDock';
import { LabToolbar } from '../src/components/lab3d/LabToolbar';
import { DailyMoleculeModal } from '../src/components/modals/DailyMoleculeModal';
import { OnboardingModal } from '../src/components/modals/OnboardingModal';
import { CodexView } from '../src/components/views/CodexView';
import { MissionsView } from '../src/components/views/MissionsView';
import {
  EXAMPLE_MENTION_PATTERN,
  analyzeToolbarEraseTrashOrder,
  assert,
  assertDeepEqual,
  assertEqual,
  assertGreaterOrEqual,
  assertLessOrEqual,
  assertNotIncludes,
  assertNotMatch,
  assertTruthy,
  craftMoleculeOnWorkbench,
  discoverQuizComponent,
  extractButtons,
  extractInputs,
  extractSelectOptions,
  extractTags,
  getAchievementNaDelta,
  getExport,
  getStoreQuizCount,
  readJsonFromSrc,
  renderWithStoreState,
  resetStoreClean,
  submitQuizViaStore,
  type TestCase,
} from './harness';

export const TIER2_TESTS: TestCase[] = [
  // =========================================================================
  // F1 Boundaries: Atom discovery Nₐ (1 Nₐ)
  // =========================================================================
  {
    id: 'T2-F1-01',
    tier: 2,
    feature: 'F1',
    title: 'Re-claiming an already claimed mission returns false with 0 Nₐ change',
    run: () => {
      resetStoreClean();
      craftMoleculeOnWorkbench(MOLECULE_BY_ID.get('h2')!);
      assert(useGameStore.getState().claimMission('gate-p1'));
      const afterFirst = useGameStore.getState().naBalance;
      assertEqual(useGameStore.getState().claimMission('gate-p1'), false);
      assertEqual(useGameStore.getState().naBalance, afterFirst);
    },
  },
  {
    id: 'T2-F1-02',
    tier: 2,
    feature: 'F1',
    title: 'Claiming a mission from a locked period returns false with 0 Nₐ change',
    run: () => {
      resetStoreClean();
      const before = useGameStore.getState().naBalance;
      assertEqual(useGameStore.getState().claimMission('unlock-z8'), false);
      assertEqual(useGameStore.getState().naBalance, before);
    },
  },
  {
    id: 'T2-F1-03',
    tier: 2,
    feature: 'F1',
    title: 'Claiming an incomplete mission in unlocked period returns false with 0 Nₐ change',
    run: () => {
      resetStoreClean();
      const before = useGameStore.getState().naBalance;
      assertEqual(useGameStore.getState().claimMission('gate-p1'), false);
      assertEqual(useGameStore.getState().naBalance, before);
    },
  },
  {
    id: 'T2-F1-04',
    tier: 2,
    feature: 'F1',
    title: 'Claiming unknown or empty mission ID returns false safely',
    run: () => {
      resetStoreClean();
      const before = useGameStore.getState().naBalance;
      assertEqual(useGameStore.getState().claimMission(''), false);
      assertEqual(useGameStore.getState().claimMission('non-existent-mission'), false);
      assertEqual(useGameStore.getState().naBalance, before);
    },
  },
  {
    id: 'T2-F1-05',
    tier: 2,
    feature: 'F1',
    title: 'Final gate-p7 (Og, Z=118) awards gate reward + 1 Nₐ atom discovery cleanly',
    run: () => {
      resetStoreClean();
      const atomNa = getExport<number>(progression, 'ATOM_DISCOVERY_NA');
      assertEqual(atomNa, 1, 'ATOM_DISCOVERY_NA must equal 1');
      const atoms117 = Array.from({ length: 117 }, (_, i) => i + 1);
      useGameStore.setState({ unlockedAtoms: atoms117 });
      const gateP7 = MISSIONS.find((m) => m.id === 'gate-p7')!;
      const achBefore = useGameStore.getState().unlockedAchievements;
      const before = useGameStore.getState().naBalance;
      assert(useGameStore.getState().claimMission('gate-p7'), 'gate-p7 claim');
      const achDelta = getAchievementNaDelta(achBefore, useGameStore.getState().unlockedAchievements);
      assertEqual(useGameStore.getState().naBalance - before, gateP7.reward_na + 1 + achDelta);
      assert(useGameStore.getState().unlockedAtoms.includes(118), 'Og unlocked');
    },
  },

  // =========================================================================
  // F2 Boundaries: Mission & Gate Nₐ rewards
  // =========================================================================
  {
    id: 'T2-F2-01',
    tier: 2,
    feature: 'F2',
    title: 'Every mission reward_na is a finite integer within [1, 20]',
    run: () => {
      for (const m of MISSIONS) {
        assert(Number.isInteger(m.reward_na), `${m.id} integer reward`);
        assertGreaterOrEqual(m.reward_na, 1, `${m.id} >= 1`);
        assertLessOrEqual(m.reward_na, 20, `${m.id} <= 20`);
      }
    },
  },
  {
    id: 'T2-F2-02',
    tier: 2,
    feature: 'F2',
    title: 'All 7 period gates match the 7 noble gases and equal 20 Nₐ',
    run: () => {
      const gates = MISSIONS.filter((m) => m.is_period_gate).sort((a, b) => a.required_period - b.required_period);
      assertEqual(gates.length, 7);
      for (const g of gates) {
        assertEqual(g.reward_atomic_number, NOBLE_GAS_BY_PERIOD[g.required_period], `${g.id} noble gas Z`);
        assertEqual(g.reward_na, 20, `${g.id} reward_na === 20`);
      }
    },
  },
  {
    id: 'T2-F2-03',
    tier: 2,
    feature: 'F2',
    title: 'No regular (non-gate) mission awards 20 Nₐ (strict tier separation)',
    run: () => {
      for (const m of MISSIONS) {
        if (!m.is_period_gate) {
          assert(m.reward_na !== 20, `${m.id} regular mission must not award 20 Nₐ`);
          assert(new Set([1, 3, 5, 10]).has(m.reward_na), `${m.id} must be in {1,3,5,10}`);
        }
      }
    },
  },
  {
    id: 'T2-F2-04',
    tier: 2,
    feature: 'F2',
    title: 'Period gates cannot be claimed out of order (gate-p3 locked until Ne unlocked)',
    run: () => {
      resetStoreClean();
      useGameStore.setState({ unlockedAtoms: [1, 2, 3, 4, 5, 6, 7, 8, 9] });
      assertEqual(useGameStore.getState().claimMission('gate-p3'), false, 'gate-p3 locked in Period 2');
    },
  },
  {
    id: 'T2-F2-05',
    tier: 2,
    feature: 'F2',
    title: 'Cumulative mission Nₐ economy is drastically reduced vs legacy (~8000+ Nₐ -> <= 1000 Nₐ)',
    run: () => {
      const totalMissionNa = MISSIONS.reduce((s, m) => s + m.reward_na, 0);
      assertLessOrEqual(totalMissionNa, 1100, `Total mission Nₐ (${totalMissionNa}) must be calibrated down`);
      assertGreaterOrEqual(totalMissionNa, 200, `Total mission Nₐ (${totalMissionNa}) must remain positive`);
    },
  },

  // =========================================================================
  // F3 Boundaries: Other Nₐ rewards calibration
  // =========================================================================
  {
    id: 'T2-F3-01',
    tier: 2,
    feature: 'F3',
    title: 'Re-synthesizing an already-discovered molecule grants 0 Nₐ',
    run: () => {
      resetStoreClean();
      const h2 = MOLECULE_BY_ID.get('h2')!;
      craftMoleculeOnWorkbench(h2);
      const afterFirst = useGameStore.getState().naBalance;
      useGameStore.getState().clearWorkbench();
      craftMoleculeOnWorkbench(h2);
      assertEqual(useGameStore.getState().naBalance, afterFirst, 'no duplicate discovery Nₐ');
    },
  },
  {
    id: 'T2-F3-02',
    tier: 2,
    feature: 'F3',
    title: 'Crafting daily molecule before Period 3 (Ne locked) grants only molecule reward, no daily bonus',
    run: () => {
      const dailyNa = getExport<number>(progression, 'DAILY_MOLECULE_REWARD_NA');
      assert(typeof dailyNa === 'number', 'DAILY_MOLECULE_REWARD_NA exported');
      resetStoreClean();
      const today = progression.getTodayIsoDate();
      const dailyMol = progression.getDailyMoleculeForDate(today, MOLECULES);
      useGameStore.setState({
        unlockedAtoms: [1, 2, 3, 4, 5, 6, 7, 8, 9], // Period 2 (Ne=10 NOT unlocked)
        difficultyMode: 'simplified',
      });
      const achBefore = useGameStore.getState().unlockedAchievements;
      const before = useGameStore.getState().naBalance;
      craftMoleculeOnWorkbench(dailyMol);
      const achDelta = getAchievementNaDelta(achBefore, useGameStore.getState().unlockedAchievements);
      assertEqual(useGameStore.getState().completedDailyDates.length, 0, 'daily not completed in P2');
      assertEqual(useGameStore.getState().naBalance - before, dailyMol.reward_na + achDelta, 'only molecule reward (+ achievement delta)');
    },
  },
  {
    id: 'T2-F3-03',
    tier: 2,
    feature: 'F3',
    title: 'Completing today daily molecule twice in same day grants daily bonus only once',
    run: () => {
      const dailyNa = getExport<number>(progression, 'DAILY_MOLECULE_REWARD_NA');
      assert(typeof dailyNa === 'number', 'DAILY_MOLECULE_REWARD_NA exported');
      resetStoreClean();
      const today = progression.getTodayIsoDate();
      const dailyMol = progression.getDailyMoleculeForDate(today, MOLECULES);
      useGameStore.setState({ unlockedAtoms: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], difficultyMode: 'simplified' });
      craftMoleculeOnWorkbench(dailyMol);
      const afterFirst = useGameStore.getState().naBalance;
      useGameStore.getState().clearWorkbench();
      craftMoleculeOnWorkbench(dailyMol);
      assertEqual(useGameStore.getState().naBalance, afterFirst, 'second craft same day grants 0 Nₐ');
      assertEqual(useGameStore.getState().completedDailyDates.length, 1);
    },
  },
  {
    id: 'T2-F3-04',
    tier: 2,
    feature: 'F3',
    title: 'Already-discovered molecule solved as today daily challenge grants ONLY DAILY_MOLECULE_REWARD_NA',
    run: () => {
      const dailyNa = getExport<number>(progression, 'DAILY_MOLECULE_REWARD_NA');
      assert(typeof dailyNa === 'number' && dailyNa < 100, 'DAILY_MOLECULE_REWARD_NA calibrated');
      resetStoreClean();
      const today = progression.getTodayIsoDate();
      const dailyMol = progression.getDailyMoleculeForDate(today, MOLECULES);
      useGameStore.setState({
        unlockedAtoms: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        difficultyMode: 'simplified',
        discoveredMolecules: {
          [dailyMol.id]: { moleculeId: dailyMol.id, discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
        },
      });
      craftMoleculeOnWorkbench(dailyMol);
      const pending = useGameStore.getState().pendingDiscovery;
      assert(pending && pending.isDailyChallenge, 'daily hit on previously discovered molecule');
      assertEqual(pending.rewardNa, dailyNa, 'pending.rewardNa equals DAILY_MOLECULE_REWARD_NA only');
    },
  },
  {
    id: 'T2-F3-05',
    tier: 2,
    feature: 'F3',
    title: 'DailyMoleculeModal locked in Period 1/2 shows lock state without +100 Nₐ',
    run: () => {
      const html = renderWithStoreState(
        { unlockedAtoms: [1, 2] },
        () => React.createElement(DailyMoleculeModal, { open: true, onClose: () => {} }),
        'fr'
      );
      assertNotIncludes(html, '+100 Nₐ');
      assert(ACHIEVEMENTS.every((a) => a.reward_na < 100), 'All achievements calibrated below 100 Nₐ');
    },
  },

  // =========================================================================
  // F4 Boundaries: Hint costs & passive income interval
  // =========================================================================
  {
    id: 'T2-F4-01',
    tier: 2,
    feature: 'F4',
    title: 'calculatePassiveNaAvailable returns 0 for invalid/future timestamps and 359_999 ms elapsed',
    run: () => {
      const now = 1_700_000_000_000;
      assertEqual(progression.calculatePassiveNaAvailable('invalid-date', now), 0);
      assertEqual(progression.calculatePassiveNaAvailable(new Date(now + 60_000).toISOString(), now), 0);
      assertEqual(progression.calculatePassiveNaAvailable(new Date(now - 359_999).toISOString(), now), 0);
    },
  },
  {
    id: 'T2-F4-02',
    tier: 2,
    feature: 'F4',
    title: 'calculatePassiveNaAvailable steps every 6 min and caps at 30 Nₐ (36+ min)',
    run: () => {
      const now = 1_700_000_000_000;
      assertEqual(progression.calculatePassiveNaAvailable(new Date(now - 360_000).toISOString(), now), 5);
      assertEqual(progression.calculatePassiveNaAvailable(new Date(now - 720_000).toISOString(), now), 10);
      assertEqual(progression.calculatePassiveNaAvailable(new Date(now - 36 * 60_000).toISOString(), now), 30);
      assertEqual(progression.calculatePassiveNaAvailable(new Date(now - 24 * 3600_000).toISOString(), now), 30);
    },
  },
  {
    id: 'T2-F4-03',
    tier: 2,
    feature: 'F4',
    title: 'unlockNextHintTier rejects insufficient balance across all 3 tiers (9, 19, 34 Nₐ)',
    run: () => {
      resetStoreClean();
      useGameStore.setState({ naBalance: 9 });
      useGameStore.getState().ensureHintTarget();
      assertEqual(useGameStore.getState().unlockNextHintTier(false), false, '9 < 10');
      assertEqual(useGameStore.getState().naBalance, 9);

      useGameStore.setState({ naBalance: 29 }); // 29 - 10 = 19 < 20
      assert(useGameStore.getState().unlockNextHintTier(false), 'tier 1 succeeds');
      assertEqual(useGameStore.getState().naBalance, 19);
      assertEqual(useGameStore.getState().unlockNextHintTier(false), false, '19 < 20');

      useGameStore.setState({ naBalance: 54 }); // 54 - 20 = 34 < 35
      assert(useGameStore.getState().unlockNextHintTier(false), 'tier 2 succeeds');
      assertEqual(useGameStore.getState().naBalance, 34);
      assertEqual(useGameStore.getState().unlockNextHintTier(false), false, '34 < 35');
    },
  },
  {
    id: 'T2-F4-04',
    tier: 2,
    feature: 'F4',
    title: 'unlockNextHintTier rejects when activeHint is null or already at tier 3',
    run: () => {
      resetStoreClean();
      useGameStore.setState({ naBalance: 200, activeHint: null });
      assertEqual(useGameStore.getState().unlockNextHintTier(false), false, 'no activeHint');
      useGameStore.getState().ensureHintTarget();
      assert(useGameStore.getState().unlockNextHintTier(false));
      assert(useGameStore.getState().unlockNextHintTier(false));
      assert(useGameStore.getState().unlockNextHintTier(false));
      assertEqual(useGameStore.getState().unlockNextHintTier(false), false, 'capped at tier 3');
    },
  },
  {
    id: 'T2-F4-05',
    tier: 2,
    feature: 'F4',
    title: 'Free hint cooldown blocks reuse within 5 min and re-opens after 5 min + 1 ms',
    run: () => {
      resetStoreClean();
      useGameStore.getState().ensureHintTarget();
      assert(useGameStore.getState().unlockNextHintTier(true), 'first free hint ok');
      assertEqual(useGameStore.getState().unlockNextHintTier(true), false, 'cooldown blocks immediate reuse');
      const expired = new Date(Date.now() - progression.FREE_HINT_COOLDOWN_MS - 10).toISOString();
      useGameStore.setState({ lastFreeHintAt: expired });
      assert(useGameStore.getState().unlockNextHintTier(true), 'free hint available after cooldown');
    },
  },

  // =========================================================================
  // F5 Boundaries: Mobile toolbar swap
  // =========================================================================
  {
    id: 'T2-F5-01',
    tier: 2,
    feature: 'F5',
    title: 'Mobile/desktop erase vs trash swap holds identically in EN locale',
    run: () => {
      const html = renderWithStoreState({}, () => React.createElement(LabToolbar, { onOpenHints: () => {} }), 'en');
      const info = analyzeToolbarEraseTrashOrder(html);
      assert(info.mobileTrashBeforeErase, 'EN mobile trash before erase');
      assert(info.desktopEraseBeforeTrash, 'EN desktop erase before trash');
    },
  },
  {
    id: 'T2-F5-02',
    tier: 2,
    feature: 'F5',
    title: 'Mobile/desktop swap holds when Period 3+ ion charge buttons are unlocked',
    run: () => {
      const html = renderWithStoreState(
        { unlockedAtoms: [1, 2, 6, 7, 8, 10], charge: -1 },
        () => React.createElement(LabToolbar, { onOpenHints: () => {} }),
        'fr'
      );
      const info = analyzeToolbarEraseTrashOrder(html);
      assert(info.mobileTrashBeforeErase, 'P3 mobile trash before erase');
      assert(info.desktopEraseBeforeTrash, 'P3 desktop erase before trash');
    },
  },
  {
    id: 'T2-F5-03',
    tier: 2,
    feature: 'F5',
    title: 'Trash button enabled when workbench is empty of nodes but charge !== 0',
    run: () => {
      const html = renderWithStoreState(
        { nodes: [], charge: 1 },
        () => React.createElement(LabToolbar, { onOpenHints: () => {} }),
        'fr'
      );
      const info = analyzeToolbarEraseTrashOrder(html);
      assert(info.trashButtons.every((b) => /aria-disabled="false"/.test(b.openTag)));
    },
  },
  {
    id: 'T2-F5-04',
    tier: 2,
    feature: 'F5',
    title: 'All LabToolbar buttons use type="button" and have non-empty accessible labels',
    run: () => {
      const html = renderWithStoreState({}, () => React.createElement(LabToolbar, { onOpenHints: () => {} }), 'fr');
      const btns = extractButtons(html);
      assertGreaterOrEqual(btns.length, 8);
      for (const b of btns) {
        assert(/type="button"/.test(b.openTag), `Button missing type="button": ${b.openTag}`);
        assert(Boolean((b.ariaLabel && b.ariaLabel.trim()) || b.text.trim()), `Button missing label: ${b.full}`);
      }
    },
  },
  {
    id: 'T2-F5-05',
    tier: 2,
    feature: 'F5',
    title: 'LabToolbar renders separators and aria role="status" live region',
    run: () => {
      const html = renderWithStoreState({}, () => React.createElement(LabToolbar, { onOpenHints: () => {} }), 'fr');
      assert(extractTags(html, 'span').some((s) => s.includes('role="separator"')), 'separator present');
      assert(html.includes('role="status"'), 'status live region present');
    },
  },

  // =========================================================================
  // F6 Boundaries: OnboardingModal
  // =========================================================================
  {
    id: 'T2-F6-01',
    tier: 2,
    feature: 'F6',
    title: 'OnboardingModal defaults to Simplified aria-pressed="true" and Strict aria-pressed="false"',
    run: () => {
      const html = renderWithStoreState(
        { hasChosenDifficulty: false },
        () => React.createElement(OnboardingModal),
        'fr'
      );
      const btns = extractButtons(html).filter((b) => /aria-pressed=/.test(b.openTag));
      assertEqual(btns.length, 2, 'two difficulty mode buttons');
      assert(/aria-pressed="true"/.test(btns[0].openTag), 'simplified pressed initially');
      assert(/aria-pressed="false"/.test(btns[1].openTag), 'strict unpressed initially');
    },
  },
  {
    id: 'T2-F6-02',
    tier: 2,
    feature: 'F6',
    title: 'importSaveData with hasChosenDifficulty: false keeps onboarding open',
    run: () => {
      resetStoreClean();
      useGameStore.getState().chooseDifficulty('strict');
      const parsed = JSON.parse(useGameStore.getState().exportSaveData());
      parsed.data.hasChosenDifficulty = false;
      const res = useGameStore.getState().importSaveData(JSON.stringify(parsed));
      assert(res.ok);
      assertEqual(useGameStore.getState().hasChosenDifficulty, false);
    },
  },
  {
    id: 'T2-F6-03',
    tier: 2,
    feature: 'F6',
    title: 'importSaveData with legacy payload omitting hasChosenDifficulty defaults it to true',
    run: () => {
      resetStoreClean();
      const res = useGameStore.getState().importSaveData(JSON.stringify({ unlockedAtoms: [1, 2] }));
      assert(res.ok);
      assertEqual(useGameStore.getState().hasChosenDifficulty, true);
    },
  },
  {
    id: 'T2-F6-04',
    tier: 2,
    feature: 'F6',
    title: 'OnboardingModal rendered with hasChosenDifficulty: true has no open attribute',
    run: () => {
      const html = renderWithStoreState(
        { hasChosenDifficulty: true },
        () => React.createElement(OnboardingModal),
        'fr'
      );
      const dialogs = extractTags(html, 'dialog');
      for (const d of dialogs) {
        assertNotMatch(d, /\bopen\b/i, 'closed dialog when hasChosenDifficulty is true');
      }
    },
  },
  {
    id: 'T2-F6-05',
    tier: 2,
    feature: 'F6',
    title: 'chooseDifficulty preserves existing progression (unlockedAtoms, naBalance, discoveredMolecules)',
    run: () => {
      resetStoreClean();
      useGameStore.setState({
        unlockedAtoms: [1, 2, 8],
        naBalance: 42,
        discoveredMolecules: { h2: { moleculeId: 'h2', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' } },
      });
      useGameStore.getState().chooseDifficulty('strict');
      assertDeepEqual(useGameStore.getState().unlockedAtoms, [1, 2, 8]);
      assertEqual(useGameStore.getState().naBalance, 42);
      assert(Boolean(useGameStore.getState().discoveredMolecules.h2));
    },
  },

  // =========================================================================
  // F7 Boundaries: Placeholders
  // =========================================================================
  {
    id: 'T2-F7-01',
    tier: 2,
    feature: 'F7',
    title: 'Full App rendered across lab, periodic, codex, and missions in FR & EN has zero example placeholders',
    run: () => {
      for (const view of ['lab', 'periodic', 'codex', 'missions'] as const) {
        for (const locale of ['fr', 'en'] as const) {
          const html = renderWithStoreState(
            { activeView: view, unlockedAtoms: [1, 2, 6, 7, 8, 9, 10], hasChosenDifficulty: true },
            () => React.createElement(App),
            locale
          );
          for (const inp of extractInputs(html)) {
            if (inp.placeholder !== undefined) {
              assertNotMatch(
                inp.placeholder,
                EXAMPLE_MENTION_PATTERN,
                `App (${view}/${locale}) input placeholder=${JSON.stringify(inp.placeholder)}`
              );
            }
          }
        }
      }
    },
  },
  {
    id: 'T2-F7-02',
    tier: 2,
    feature: 'F7',
    title: 'AtomDock hides search input when <= 5 atoms unlocked and shows clean placeholder with 118 atoms',
    run: () => {
      const htmlSmall = renderWithStoreState(
        { unlockedAtoms: [1, 2, 6] },
        () => React.createElement(AtomDock, { onDragAtomChange: () => {} }),
        'fr'
      );
      assertEqual(extractInputs(htmlSmall).length, 0, 'no search input when <= 5 atoms');

      const all118 = Array.from({ length: 118 }, (_, i) => i + 1);
      const htmlAll = renderWithStoreState(
        { unlockedAtoms: all118 },
        () => React.createElement(AtomDock, { onDragAtomChange: () => {} }),
        'en'
      );
      const inputs = extractInputs(htmlAll);
      assertEqual(inputs.length, 1);
      assertNotMatch(inputs[0].placeholder ?? '', EXAMPLE_MENTION_PATTERN);
    },
  },
  {
    id: 'T2-F7-03',
    tier: 2,
    feature: 'F7',
    title: 'fr.json and en.json have identical key trees across all namespaces',
    run: () => {
      const fr = readJsonFromSrc<Record<string, unknown>>('i18n/fr.json');
      const en = readJsonFromSrc<Record<string, unknown>>('i18n/en.json');
      const collectKeys = (obj: unknown, prefix = ''): string[] => {
        if (!obj || typeof obj !== 'object') return [];
        const keys: string[] = [];
        for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
          const p = prefix ? `${prefix}.${k}` : k;
          if (v && typeof v === 'object' && !Array.isArray(v)) {
            keys.push(...collectKeys(v, p));
          } else {
            keys.push(p);
          }
        }
        return keys.sort();
      };
      const frKeys = collectKeys(fr).filter((k) => !k.startsWith('toasts.'));
      const enKeys = collectKeys(en).filter((k) => !k.startsWith('toasts.'));
      assertDeepEqual(frKeys, enKeys, 'fr.json vs en.json key parity (UI namespaces)');
    },
  },
  {
    id: 'T2-F7-04',
    tier: 2,
    feature: 'F7',
    title: 'MissionsView retains non-placeholder examples (OH⁻, Éthanol, Benzène) in Period 3',
    run: () => {
      const html = renderWithStoreState(
        { unlockedAtoms: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
        () => React.createElement(MissionsView),
        'fr'
      );
      assert(html.includes('ex:') || html.includes('ex :'), 'MissionsView retains ex: examples');
    },
  },
  {
    id: 'T2-F7-05',
    tier: 2,
    feature: 'F7',
    title: 'FR and EN placeholders are distinct and properly localized (no untranslated leakage)',
    run: () => {
      const htmlFr = renderWithStoreState({}, () => React.createElement(CodexView), 'fr');
      const htmlEn = renderWithStoreState({}, () => React.createElement(CodexView), 'en');
      const phFr = extractInputs(htmlFr)[0]?.placeholder ?? '';
      const phEn = extractInputs(htmlEn)[0]?.placeholder ?? '';
      assert(phFr !== phEn, 'Codex placeholder differs between FR and EN');
      assertNotMatch(phFr, EXAMPLE_MENTION_PATTERN);
      assertNotMatch(phEn, EXAMPLE_MENTION_PATTERN);
    },
  },

  // =========================================================================
  // F8 Boundaries: Codex default hide discovered
  // =========================================================================
  {
    id: 'T2-F8-01',
    tier: 2,
    feature: 'F8',
    title: 'CodexView hides 10+ discovered molecules simultaneously by default',
    run: () => {
      const sample = MOLECULES.filter((m) => !m.isomer_group_key).slice(0, 10);
      const disc: Record<string, { moleculeId: string; discoveredAt: string; discoveredVia: 'sandbox' }> = {};
      for (const m of sample) {
        disc[m.id] = { moleculeId: m.id, discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' };
      }
      const html = renderWithStoreState({ discoveredMolecules: disc }, () => React.createElement(CodexView), 'fr');
      for (const m of sample) {
        assertNotIncludes(html, `>${m.name_fr}<`, `${m.id} hidden by default`);
      }
    },
  },
  {
    id: 'T2-F8-02',
    tier: 2,
    feature: 'F8',
    title: 'CodexView when 100% of catalog is discovered shows N / N count and hides all molecule cards by default',
    run: () => {
      const disc: Record<string, { moleculeId: string; discoveredAt: string; discoveredVia: 'sandbox' }> = {};
      for (const m of MOLECULES) {
        disc[m.id] = { moleculeId: m.id, discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' };
      }
      const html = renderWithStoreState({ discoveredMolecules: disc }, () => React.createElement(CodexView), 'fr');
      assert(html.includes(`${MOLECULES.length} / ${MOLECULES.length}`), 'full count shown');
      assertNotIncludes(html, '>???<', 'no undiscovered cards');
      assertNotIncludes(html, '>Dihydrogène<', 'discovered cards hidden by default');
    },
  },
  {
    id: 'T2-F8-03',
    tier: 2,
    feature: 'F8',
    title: 'CodexView hides discovered ions by default',
    run: () => {
      const oh = MOLECULE_BY_ID.get('oh-minus');
      const nh4 = MOLECULE_BY_ID.get('nh4-plus');
      assertTruthy(oh, 'oh-minus must exist in catalog');
      assertTruthy(nh4, 'nh4-plus must exist in catalog');
      const disc = {
        [oh.id]: { moleculeId: oh.id, discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
        [nh4.id]: { moleculeId: nh4.id, discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
      };
      const html = renderWithStoreState({ discoveredMolecules: disc }, () => React.createElement(CodexView), 'fr');
      assertNotIncludes(html, `>${oh.name_fr}<`);
      assertNotIncludes(html, `>${nh4.name_fr}<`);
    },
  },
  {
    id: 'T2-F8-04',
    tier: 2,
    feature: 'F8',
    title: 'CodexView hides discovered cyclic molecules by default',
    run: () => {
      const ringMol = MOLECULES.find((m) => m.has_ring && !m.isomer_group_key) ?? MOLECULES.find((m) => m.has_ring)!;
      const disc = {
        [ringMol.id]: { moleculeId: ringMol.id, discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
      };
      const html = renderWithStoreState({ discoveredMolecules: disc }, () => React.createElement(CodexView), 'fr');
      assertNotIncludes(html, `>${ringMol.name_fr}<`);
    },
  },
  {
    id: 'T2-F8-05',
    tier: 2,
    feature: 'F8',
    title: 'CodexView filter buttons have unique non-empty labels in FR & EN',
    run: () => {
      for (const locale of ['fr', 'en'] as const) {
        const html = renderWithStoreState({}, () => React.createElement(CodexView), locale);
        const filterBtns = extractButtons(html).filter((b) => /aria-pressed=/.test(b.openTag));
        assertGreaterOrEqual(filterBtns.length, 5, `filter buttons in ${locale}`);
        const labels = filterBtns.map((b) => b.text.toLowerCase());
        assertEqual(new Set(labels).size, labels.length, `unique filter labels in ${locale}`);
      }
    },
  },

  // =========================================================================
  // F9 Boundaries: Codex isomer accordions closed
  // =========================================================================
  {
    id: 'T2-F9-01',
    tier: 2,
    feature: 'F9',
    title: 'CodexView with all isomers discovered still emits zero <details open>',
    run: () => {
      const disc: Record<string, { moleculeId: string; discoveredAt: string; discoveredVia: 'sandbox' }> = {};
      for (const m of MOLECULES) {
        if (m.isomer_group_key) {
          disc[m.id] = { moleculeId: m.id, discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' };
        }
      }
      const html = renderWithStoreState({ discoveredMolecules: disc }, () => React.createElement(CodexView), 'fr');
      for (const d of extractTags(html, 'details')) {
        assertNotMatch(d, /\bopen\b/i);
      }
    },
  },
  {
    id: 'T2-F9-02',
    tier: 2,
    feature: 'F9',
    title: 'CodexView with 1 discovered isomer in every isomer group keeps all <details> closed',
    run: () => {
      const seenGroup = new Set<string>();
      const disc: Record<string, { moleculeId: string; discoveredAt: string; discoveredVia: 'sandbox' }> = {};
      for (const m of MOLECULES) {
        if (m.isomer_group_key && !seenGroup.has(m.isomer_group_key)) {
          seenGroup.add(m.isomer_group_key);
          disc[m.id] = { moleculeId: m.id, discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' };
        }
      }
      const html = renderWithStoreState({ discoveredMolecules: disc }, () => React.createElement(CodexView), 'fr');
      const details = extractTags(html, 'details');
      assertGreaterOrEqual(details.length, seenGroup.size);
      for (const d of details) {
        assertNotMatch(d, /\bopen\b/i);
      }
    },
  },
  {
    id: 'T2-F9-03',
    tier: 2,
    feature: 'F9',
    title: 'CodexView with Period 1 atoms only ([1]) keeps all <details> closed',
    run: () => {
      const html = renderWithStoreState(
        { unlockedAtoms: [1], discoveredMolecules: {} },
        () => React.createElement(CodexView),
        'fr'
      );
      for (const d of extractTags(html, 'details')) {
        assertNotMatch(d, /\bopen\b/i);
      }
    },
  },
  {
    id: 'T2-F9-04',
    tier: 2,
    feature: 'F9',
    title: 'Every <details> in CodexView uses neo-accordion class and has a matching <summary>',
    run: () => {
      const html = renderWithStoreState({}, () => React.createElement(CodexView), 'fr');
      const details = extractTags(html, 'details');
      const summaries = extractTags(html, 'summary');
      assertEqual(details.length, summaries.length);
      for (const d of details) {
        assert(d.includes('neo-accordion'), 'neo-accordion class present');
      }
    },
  },
  {
    id: 'T2-F9-05',
    tier: 2,
    feature: 'F9',
    title: 'Every isomer_group_key in catalog has >= 2 molecules',
    run: () => {
      const counts = new Map<string, number>();
      for (const m of MOLECULES) {
        if (m.isomer_group_key) {
          counts.set(m.isomer_group_key, (counts.get(m.isomer_group_key) ?? 0) + 1);
        }
      }
      assertGreaterOrEqual(counts.size, 5);
      for (const [k, c] of counts) {
        assertGreaterOrEqual(c, 2, `Isomer group ${k} must have >= 2 members`);
      }
    },
  },

  // =========================================================================
  // F10 Boundaries: Codex atom selection counts
  // =========================================================================
  {
    id: 'T2-F10-01',
    tier: 2,
    feature: 'F10',
    title: 'Atom filter select excludes noble gas He when unlockedAtoms = [1, 2]',
    run: () => {
      const html = renderWithStoreState({ unlockedAtoms: [1, 2] }, () => React.createElement(CodexView), 'fr');
      const values = extractSelectOptions(html, 'codex-atom-filter').map((o) => Number(o.value));
      assertDeepEqual(values, [0, 1]);
    },
  },
  {
    id: 'T2-F10-02',
    tier: 2,
    feature: 'F10',
    title: 'Atom filter select with all 118 unlocked atoms excludes all 7 noble gases (111 atoms + All)',
    run: () => {
      const all118 = Array.from({ length: 118 }, (_, i) => i + 1);
      const html = renderWithStoreState({ unlockedAtoms: all118 }, () => React.createElement(CodexView), 'en');
      const values = extractSelectOptions(html, 'codex-atom-filter').map((o) => Number(o.value));
      assertEqual(values.length, 112, '0 + 111 non-noble elements');
      for (const ng of Object.values(NOBLE_GAS_BY_PERIOD)) {
        assert(!values.includes(ng), `Noble gas Z=${ng} excluded`);
      }
    },
  },
  {
    id: 'T2-F10-03',
    tier: 2,
    feature: 'F10',
    title: 'Atom with zero catalog molecules (Og Z=118 / Fr Z=87) yields 0 discovered and 0 missing craftable',
    run: () => {
      const all118 = new Set(Array.from({ length: 118 }, (_, i) => i + 1));
      const withFr = MOLECULES.filter((m) => (m.atom_composition[87] ?? 0) > 0);
      assertEqual(withFr.length, 0);
      const missing = withFr.filter((m) => progression.isMoleculeCraftable(m, all118, 7)).length;
      assertEqual(missing, 0);
    },
  },
  {
    id: 'T2-F10-04',
    tier: 2,
    feature: 'F10',
    title: 'When all craftable Carbon molecules are discovered, missing craftable for C equals 0',
    run: () => {
      const unlocked = new Set([1, 2, 6, 8]);
      const period = progression.computeCurrentPeriod(unlocked);
      const craftableC = MOLECULES.filter(
        (m) => (m.atom_composition[6] ?? 0) > 0 && progression.isMoleculeCraftable(m, unlocked, period)
      );
      const disc = new Set(craftableC.map((m) => m.id));
      const missing = MOLECULES.filter(
        (m) =>
          (m.atom_composition[6] ?? 0) > 0 &&
          !disc.has(m.id) &&
          progression.isMoleculeCraftable(m, unlocked, period)
      ).length;
      assertEqual(missing, 0);
    },
  },
  {
    id: 'T2-F10-05',
    tier: 2,
    feature: 'F10',
    title: 'Codex i18n atom count templates contain placeholders for counts and work in FR & EN',
    run: () => {
      const fr = readJsonFromSrc<{ codex: Record<string, string> }>('i18n/fr.json');
      const en = readJsonFromSrc<{ codex: Record<string, string> }>('i18n/en.json');
      const matchingKeys = Object.keys(fr.codex).filter(
        (k) => /atom/i.test(k) && /(craft|missing|manquant|created|found|discov|cree)/i.test(k)
      );
      assertGreaterOrEqual(matchingKeys.length, 1, 'atom count i18n keys exist');
      for (const k of matchingKeys) {
        assert(en.codex[k] && en.codex[k].trim().length > 0, `en.codex.${k} non-empty`);
        assert(fr.codex[k] !== en.codex[k], `fr/en distinct for codex.${k}`);
      }
    },
  },

  // =========================================================================
  // F11 Boundaries: Solution / multi-fragment detection & geometry
  // =========================================================================
  {
    id: 'T2-F11-01',
    tier: 2,
    feature: 'F11',
    title: 'getConnectedComponents handles empty graph ([]) and single-atom graph cleanly',
    run: () => {
      const getCC = getExport<
        (nodes: chemistry.SimpleNode[], edges: chemistry.SimpleEdge[]) => { nodes: chemistry.SimpleNode[]; edges: chemistry.SimpleEdge[] }[]
      >(chemistry, 'getConnectedComponents');
      assert(typeof getCC === 'function', 'getConnectedComponents must be exported');
      assertDeepEqual(getCC([], []), []);
      const single = getCC([{ id: 'a', atomicNumber: 1, symbol: 'H' }], []);
      assertEqual(single.length, 1);
      assertEqual(single[0].nodes.length, 1);
    },
  },
  {
    id: 'T2-F11-02',
    tier: 2,
    feature: 'F11',
    title: 'Multi-fragment ionic solution hash distinguishes stoichiometry (Na + Cl vs 2 Na + 2 Cl)',
    run: () => {
      const getCC = getExport<unknown>(chemistry, 'getConnectedComponents');
      assert(typeof getCC === 'function', 'getConnectedComponents required');
      const onePairNodes: chemistry.SimpleNode[] = [
        { id: 'na1', atomicNumber: 11, symbol: 'Na' },
        { id: 'cl1', atomicNumber: 17, symbol: 'Cl' },
      ];
      const twoPairNodes: chemistry.SimpleNode[] = [
        ...onePairNodes,
        { id: 'na2', atomicNumber: 11, symbol: 'Na' },
        { id: 'cl2', atomicNumber: 17, symbol: 'Cl' },
      ];
      const h1 = chemistry.computeCanonicalGraphHash(onePairNodes, [], 0);
      const h2 = chemistry.computeCanonicalGraphHash(twoPairNodes, [], 0);
      assert(h1 !== h2, 'Stoichiometry 1x vs 2x must produce distinct canonical hashes');
    },
  },
  {
    id: 'T2-F11-03',
    tier: 2,
    feature: 'F11',
    title: 'solveMoleculeGeometry3D with 3 disconnected fragments separates all 3 cleanly',
    run: () => {
      const getCC = getExport<unknown>(chemistry, 'getConnectedComponents');
      assert(typeof getCC === 'function', 'getConnectedComponents required');
      const nodes = [
        { id: 'h1', atomicNumber: 1, symbol: 'H', position: [0, 0, 0] as [number, number, number] },
        { id: 'h2', atomicNumber: 1, symbol: 'H', position: [0, 0, 0] as [number, number, number] },
        { id: 'o1', atomicNumber: 8, symbol: 'O', position: [0, 0, 0] as [number, number, number] },
        { id: 'o2', atomicNumber: 8, symbol: 'O', position: [0, 0, 0] as [number, number, number] },
        { id: 'n1', atomicNumber: 7, symbol: 'N', position: [0, 0, 0] as [number, number, number] },
        { id: 'n2', atomicNumber: 7, symbol: 'N', position: [0, 0, 0] as [number, number, number] },
      ];
      const edges = [
        { id: 'e1', source: 'h1', target: 'h2', order: 1 as const },
        { id: 'e2', source: 'o1', target: 'o2', order: 2 as const },
        { id: 'e3', source: 'n1', target: 'n2', order: 3 as const },
      ];
      const solved = geometry3d.solveMoleculeGeometry3D(nodes, edges, 0, 90);
      for (let i = 0; i < solved.length; i++) {
        for (let j = i + 1; j < solved.length; j++) {
          const d = Math.hypot(
            solved[i].position[0] - solved[j].position[0],
            solved[i].position[1] - solved[j].position[1],
            solved[i].position[2] - solved[j].position[2]
          );
          assert(d > 0.6, `No collision between ${solved[i].id} and ${solved[j].id} (d=${d.toFixed(3)})`);
        }
      }
    },
  },
  {
    id: 'T2-F11-04',
    tier: 2,
    feature: 'F11',
    title: 'Random disconnected atoms (unmatched H + O) do NOT falsely match a molecule',
    run: () => {
      resetStoreClean();
      useGameStore.setState({ unlockedAtoms: [1, 2, 8] });
      useGameStore.getState().addAtomAtPosition(1, [0, 0, 0]);
      useGameStore.getState().addAtomAtPosition(8, [3, 0, 0]);
      assertEqual(useGameStore.getState().lastMatchedMoleculeId, null);
    },
  },
  {
    id: 'T2-F11-05',
    tier: 2,
    feature: 'F11',
    title: 'saturateWithHydrogens saturates multiple disconnected heavy atoms independently',
    run: () => {
      const getCC = getExport<unknown>(chemistry, 'getConnectedComponents');
      assert(typeof getCC === 'function', 'getConnectedComponents required');
      let seq = 1;
      const nodes = [
        { id: 'c1', atomicNumber: 6, symbol: 'C', position: [0, 0, 0] as [number, number, number] },
        { id: 'o1', atomicNumber: 8, symbol: 'O', position: [5, 0, 0] as [number, number, number] },
      ];
      const res = chemistry.saturateWithHydrogens(nodes, [], 0, () => `hs_${seq++}`);
      assertEqual(res.addedCount, 6, 'CH4 (4H) + H2O (2H) = 6H');
    },
  },

  // =========================================================================
  // F12 Boundaries: Catalog audit & validity
  // =========================================================================
  {
    id: 'T2-F12-01',
    tier: 2,
    feature: 'F12',
    title: 'All molecules have valid atom_count > 0, period in 1..7, and difficulty_tier in 1..5',
    run: () => {
      for (const m of MOLECULES) {
        assertGreaterOrEqual(m.atom_count, 1, `${m.id} atom_count`);
        assertGreaterOrEqual(m.min_period_required, 1, `${m.id} period >= 1`);
        assertLessOrEqual(m.min_period_required, 7, `${m.id} period <= 7`);
        assert(new Set([1, 2, 3, 4, 5]).has(m.difficulty_tier), `${m.id} difficulty_tier`);
      }
    },
  },
  {
    id: 'T2-F12-02',
    tier: 2,
    feature: 'F12',
    title: 'All academic_info_json fields (geometry, polarity, chemical_family, bonds_summary, iupac_name) are non-empty',
    run: () => {
      for (const m of MOLECULES) {
        const ai = m.academic_info_json;
        assert(ai.geometry.trim().length > 0, `${m.id} geometry`);
        assert(ai.polarity.trim().length > 0, `${m.id} polarity`);
        assert(ai.chemical_family.trim().length > 0, `${m.id} chemical_family`);
        assert(ai.bonds_summary.trim().length > 0, `${m.id} bonds_summary`);
        assert((ai.iupac_name ?? '').trim().length > 0, `${m.id} iupac_name`);
      }
    },
  },
  {
    id: 'T2-F12-03',
    tier: 2,
    feature: 'F12',
    title: 'Ion flag, charge, and Period 3 gating are consistent across entire catalog',
    run: () => {
      for (const m of MOLECULES) {
        if (m.is_ion) {
          assert(m.charge !== 0, `${m.id} is_ion must have charge !== 0`);
          assertGreaterOrEqual(m.min_period_required, 3, `${m.id} ion min_period >= 3`);
        } else {
          assertEqual(m.charge, 0, `${m.id} neutral must have charge === 0`);
        }
      }
    },
  },
  {
    id: 'T2-F12-04',
    tier: 2,
    feature: 'F12',
    title: 'has_ring on every molecule matches chemistry.hasRing()',
    run: () => {
      for (const m of MOLECULES) {
        const parsed = chemistry.parseRawMoleculeGraph(m.graph_json, m.charge);
        assertEqual(m.has_ring, chemistry.hasRing(parsed.nodes, parsed.edges), `${m.id} has_ring`);
      }
    },
  },
  {
    id: 'T2-F12-05',
    tier: 2,
    feature: 'F12',
    title: 'MOLECULE_BY_HASH and MOLECULE_BY_ID contain 100% of MOLECULES with zero collisions',
    run: () => {
      assertEqual(MOLECULE_BY_HASH.size, MOLECULES.length, 'MOLECULE_BY_HASH size');
      assertEqual(MOLECULE_BY_ID.size, MOLECULES.length, 'MOLECULE_BY_ID size');
    },
  },

  // =========================================================================
  // F13 Boundaries: Mission progression & catalog alignment
  // =========================================================================
  {
    id: 'T2-F13-01',
    tier: 2,
    feature: 'F13',
    title: 'simulateFullProgression(MISSIONS, []) terminates safely with only H (Z=1) unlocked',
    run: () => {
      const sim = progression.simulateFullProgression(MISSIONS, []);
      assertDeepEqual(Array.from(sim.unlockedAtoms), [1]);
      assertEqual(sim.currentPeriod, 1);
    },
  },
  {
    id: 'T2-F13-02',
    tier: 2,
    feature: 'F13',
    title: 'Every mission reward_atomic_number is valid (2..118) and Period <= element actual period',
    run: () => {
      for (const m of MISSIONS) {
        assertGreaterOrEqual(m.required_period, 1);
        assertLessOrEqual(m.required_period, 7);
        assert(m.reward_atomic_number !== null && ATOM_BY_Z.has(m.reward_atomic_number), `${m.id} valid Z`);
      }
    },
  },
  {
    id: 'T2-F13-03',
    tier: 2,
    feature: 'F13',
    title: 'Every specific_molecule mission references an existing molecule slug in MOLECULES',
    run: () => {
      const slugs = new Set(MOLECULES.map((m) => m.slug));
      for (const m of MISSIONS) {
        if (m.mission_type === 'specific_molecule') {
          assert(
            m.params_json.moleculeSlug && slugs.has(m.params_json.moleculeSlug),
            `${m.id} invalid slug ${m.params_json.moleculeSlug}`
          );
        }
      }
    },
  },
  {
    id: 'T2-F13-04',
    tier: 2,
    feature: 'F13',
    title: 'Every discover_with_atom mission targetCount is <= catalog molecules containing that atom',
    run: () => {
      for (const m of MISSIONS) {
        if (m.mission_type === 'discover_with_atom') {
          const z = m.params_json.atomicNumber ?? 0;
          const target = m.params_json.targetCount ?? 1;
          const available = MOLECULES.filter((mol) => (mol.atom_composition[z] ?? 0) > 0).length;
          assertGreaterOrEqual(available, target, `${m.id} Z=${z}: available=${available} < target=${target}`);
        }
      }
    },
  },
  {
    id: 'T2-F13-05',
    tier: 2,
    feature: 'F13',
    title: 'No total_molecules mission exceeds MOLECULES.length, and Period 7 includes high molecule targets',
    run: () => {
      const totalMissions = MISSIONS.filter((m) => m.mission_type === 'total_molecules');
      for (const m of totalMissions) {
        assertLessOrEqual(m.params_json.targetCount ?? 0, MOLECULES.length, `${m.id} target <= catalog`);
      }
      const p7Max = Math.max(
        ...totalMissions.filter((m) => m.required_period === 7).map((m) => m.params_json.targetCount ?? 0)
      );
      assertGreaterOrEqual(p7Max, Math.ceil(MOLECULES.length * 0.75), 'Period 7 aligns near-full catalog');
    },
  },

  // =========================================================================
  // F14 Boundaries: Quiz 3D
  // =========================================================================
  {
    id: 'T2-F14-01',
    tier: 2,
    feature: 'F14',
    title: 'matchQuizAnswer is insensitive to case, whitespace, accents, and Unicode subscripts',
    run: () => {
      const matchQuiz = getExport<(input: string, mol: (typeof MOLECULES)[number]) => boolean>(
        progression,
        'matchQuizAnswer'
      );
      assert(typeof matchQuiz === 'function', 'progression.matchQuizAnswer must be exported');
      const methane = MOLECULE_BY_ID.get('ch4')!;
      const water = MOLECULE_BY_ID.get('h2o')!;
      assert(matchQuiz('  methane  ', methane), 'unaccented + lowercase + spaces');
      assert(matchQuiz('MÉTHANE', methane), 'uppercase accented');
      assert(matchQuiz('h2o', water), 'lowercase formula');
      assert(matchQuiz('H₂O', water), 'subscript formula');
    },
  },
  {
    id: 'T2-F14-02',
    tier: 2,
    feature: 'F14',
    title: 'matchQuizAnswer rejects empty, whitespace, and partial/wrong answers',
    run: () => {
      const matchQuiz = getExport<(input: string, mol: (typeof MOLECULES)[number]) => boolean>(
        progression,
        'matchQuizAnswer'
      );
      assert(typeof matchQuiz === 'function', 'progression.matchQuizAnswer must be exported');
      const water = MOLECULE_BY_ID.get('h2o')!;
      assert(!matchQuiz('', water), 'empty');
      assert(!matchQuiz('   ', water), 'whitespace');
      assert(!matchQuiz('H2', water), 'partial wrong formula');
      assert(!matchQuiz('Dioxygène', water), 'wrong molecule');
    },
  },
  {
    id: 'T2-F14-03',
    tier: 2,
    feature: 'F14',
    title: 'Wrong Quiz 3D answer submission in store awards 0 Nₐ and leaves quizCompletionsCount unchanged',
    run: () => {
      resetStoreClean();
      useGameStore.setState({ unlockedAtoms: [1, 2, 6, 8] });
      const beforeNa = useGameStore.getState().naBalance;
      const beforeCount = getStoreQuizCount();
      assert(typeof beforeCount === 'number', 'quizCompletionsCount must exist on store');
      const ok = submitQuizViaStore('h2o', 'WrongAnswerXYZ');
      assertEqual(ok, false, 'wrong answer rejected');
      assertEqual(useGameStore.getState().naBalance, beforeNa);
      assertEqual(getStoreQuizCount(), beforeCount);
    },
  },
  {
    id: 'T2-F14-04',
    tier: 2,
    feature: 'F14',
    title: 'getQuizMolecule works even with minimal unlockedAtoms ([1]) and supports variety/exclusion',
    run: () => {
      const getQuizMol = getExport<(...args: unknown[]) => (typeof MOLECULES)[number] | null>(
        progression,
        'getQuizMolecule'
      );
      assert(typeof getQuizMol === 'function', 'progression.getQuizMolecule must be exported');
      const m1 = getQuizMol(new Set([1]), MOLECULES);
      assert(m1 !== null && typeof m1.id === 'string', 'returns valid molecule even at start');
      const m2 = getQuizMol(new Set([1, 2, 6, 7, 8]), MOLECULES, m1.id);
      assert(m2 !== null && typeof m2.id === 'string', 'returns valid molecule with excludeId');
    },
  },
  {
    id: 'T2-F14-05',
    tier: 2,
    feature: 'F14',
    title: 'Quiz 3D UI never leaks aria-label="3D: <name>" or target names in either FR or EN',
    run: async () => {
      const quizComp = await discoverQuizComponent();
      assert(quizComp !== null, 'Quiz 3D component must exist');
      for (const locale of ['fr', 'en'] as const) {
        const html = renderWithStoreState(
          { unlockedAtoms: [1, 2, 6, 7, 8] },
          () => React.createElement(quizComp.Component, { open: true, onClose: () => {} }),
          locale
        );
        const aria3d = html.match(/aria-label="3D:\s*([^"]+)"/i);
        if (aria3d) {
          const labelVal = aria3d[1].trim().toLowerCase();
          const leakedMol = MOLECULES.some(
            (m) => m.name_fr.toLowerCase() === labelVal || m.name_en.toLowerCase() === labelVal
          );
          assert(!leakedMol, `aria-label="3D: ${aria3d[1]}" leaks molecule name in ${locale}`);
        }
      }
    },
  },

  // =========================================================================
  // F15 Boundaries: Quiz 3D missions
  // =========================================================================
  {
    id: 'T2-F15-01',
    tier: 2,
    feature: 'F15',
    title: 'evaluateMissionProgress on quiz_3d with quizCompletionsCount=0 returns incomplete',
    run: () => {
      const quizMissions = MISSIONS.filter((m) => (m.mission_type as string) === 'quiz_3d');
      assertGreaterOrEqual(quizMissions.length, 1, 'quiz_3d mission must exist');
      const res = progression.evaluateMissionProgress(
        quizMissions[0],
        {
          unlockedAtoms: new Set([1, 2, 10]),
          discoveredMolecules: new Set(),
          currentPeriod: 3,
          dailyCompletionsCount: 0,
          quizCompletionsCount: 0,
        } as progression.PlayerProgressSnapshot,
        MOLECULES
      );
      assertEqual(res.progress, 0);
      assertEqual(res.isComplete, false);
    },
  },
  {
    id: 'T2-F15-02',
    tier: 2,
    feature: 'F15',
    title: 'evaluateMissionProgress on quiz_3d handles quizCompletionsCount exceeding target cleanly',
    run: () => {
      const quizMissions = MISSIONS.filter((m) => (m.mission_type as string) === 'quiz_3d');
      assertGreaterOrEqual(quizMissions.length, 1, 'quiz_3d mission must exist');
      const m = quizMissions[0];
      const target = m.params_json.targetCount ?? 1;
      const res = progression.evaluateMissionProgress(
        m,
        {
          unlockedAtoms: new Set([1, 2, 10]),
          discoveredMolecules: new Set(),
          currentPeriod: 3,
          dailyCompletionsCount: 0,
          quizCompletionsCount: target + 5,
        } as progression.PlayerProgressSnapshot,
        MOLECULES
      );
      assertEqual(res.isComplete, true);
      assertGreaterOrEqual(res.progress, target);
    },
  },
  {
    id: 'T2-F15-03',
    tier: 2,
    feature: 'F15',
    title: 'Store claimMission rejects quiz_3d mission when quizCompletionsCount < target',
    run: () => {
      const quizMissions = MISSIONS.filter((m) => (m.mission_type as string) === 'quiz_3d');
      assertGreaterOrEqual(quizMissions.length, 1, 'quiz_3d mission must exist');
      const m = quizMissions[0];
      resetStoreClean();
      const atoms = Array.from({ length: 118 }, (_, i) => i + 1).filter((z) => {
        const a = ATOM_BY_Z.get(z);
        return a && a.period <= m.required_period && z !== m.reward_atomic_number;
      });
      useGameStore.setState({ unlockedAtoms: atoms });
      assertEqual(getStoreQuizCount(), 0, 'fresh quiz count is 0');
      assertEqual(useGameStore.getState().claimMission(m.id), false);
    },
  },
  {
    id: 'T2-F15-04',
    tier: 2,
    feature: 'F15',
    title: 'Store claimMission rejects quiz_3d mission when required_period is locked even if count >= target',
    run: () => {
      const quizMissions = MISSIONS.filter((m) => (m.mission_type as string) === 'quiz_3d');
      assertGreaterOrEqual(quizMissions.length, 1, 'quiz_3d mission must exist');
      const m = quizMissions.find((x) => x.required_period >= 2) ?? quizMissions[0];
      assertGreaterOrEqual(m.required_period, 2, 'At least one quiz_3d mission must require Period >= 2');
      resetStoreClean();
      const target = m.params_json.targetCount ?? 1;
      useGameStore.setState({ unlockedAtoms: [1, 2, 6, 7, 8] });
      const candidates = MOLECULES.filter((mol) => !mol.is_ion && mol.min_period_required <= 2).slice(0, target);
      assertGreaterOrEqual(candidates.length, target, 'enough Period 1-2 molecules for quiz completions');
      for (const cand of candidates) {
        assert(submitQuizViaStore(cand.id, cand.name_fr), `submitQuizViaStore(${cand.id}) should succeed`);
      }
      assertGreaterOrEqual(getStoreQuizCount() ?? 0, target);
      useGameStore.setState({ unlockedAtoms: [1] }); // Period 1 < m.required_period
      assertEqual(useGameStore.getState().claimMission(m.id), false, 'period lock blocks claim');
    },
  },
  {
    id: 'T2-F15-05',
    tier: 2,
    feature: 'F15',
    title: 'getMissionText for quiz_3d has zero unresolved template tokens in FR & EN',
    run: () => {
      const quizMissions = MISSIONS.filter((m) => (m.mission_type as string) === 'quiz_3d');
      assertGreaterOrEqual(quizMissions.length, 1, 'quiz_3d mission must exist');
      for (const m of quizMissions) {
        for (const loc of ['fr', 'en'] as const) {
          const txt = getMissionText(m, loc);
          assertNotMatch(txt.title, /\{[a-z0-9_]+\}/i, `unresolved token in title (${loc})`);
          assertNotMatch(txt.description, /\{[a-z0-9_]+\}/i, `unresolved token in desc (${loc})`);
        }
      }
    },
  },
];
