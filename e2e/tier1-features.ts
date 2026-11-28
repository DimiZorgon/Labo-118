import React from 'react';
import { ACHIEVEMENTS } from '../src/data/achievements';
import { ATOM_BY_Z } from '../src/data/atoms';
import { MISSIONS, MISSION_BY_REWARD_Z } from '../src/data/missions';
import { MOLECULES, MOLECULE_BY_ID } from '../src/data/molecules';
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
import { TopBar } from '../src/components/views/TopBar';
import {
  EXAMPLE_MENTION_PATTERN,
  analyzeToolbarEraseTrashOrder,
  assert,
  assertDeepEqual,
  assertEqual,
  assertGreaterOrEqual,
  assertIncludes,
  assertLessOrEqual,
  assertNotIncludes,
  assertNotMatch,
  assertQuizHtmlNoLeak,
  buildPositionedGraph,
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
  readTextFromSrc,
  renderWithStoreState,
  resetStoreClean,
  submitQuizViaStore,
  type TestCase,
} from './harness';

// ============================================================================
// Helper: Period 1 -> Period 2 unlock up to Oxygen mission ready
// ============================================================================
function unlockThroughPeriod1(): void {
  const h2 = MOLECULE_BY_ID.get('h2');
  assert(h2, 'h2 must exist in catalog');
  craftMoleculeOnWorkbench(h2);
  const ok = useGameStore.getState().claimMission('gate-p1');
  assert(ok, 'gate-p1 claim should succeed after crafting h2');
}

export const TIER1_TESTS: TestCase[] = [
  // =========================================================================
  // F1: Atom discovery Nₐ reward (1 Nₐ)
  // =========================================================================
  {
    id: 'T1-F1-01',
    tier: 1,
    feature: 'F1',
    title: 'ATOM_DISCOVERY_NA constant exported and equals 1',
    run: () => {
      const atomNa = getExport<number>(progression, 'ATOM_DISCOVERY_NA');
      assertEqual(atomNa, 1, 'progression.ATOM_DISCOVERY_NA');
    },
  },
  {
    id: 'T1-F1-02',
    tier: 1,
    feature: 'F1',
    title: 'Claiming regular element-unlock mission adds mission.reward_na + 1 Nₐ for new atom',
    run: () => {
      resetStoreClean();
      unlockThroughPeriod1();
      const missionO = MISSIONS.find((m) => m.id === 'unlock-z8');
      assert(missionO, 'unlock-z8 mission must exist');
      const achBefore = useGameStore.getState().unlockedAchievements;
      const before = useGameStore.getState().naBalance;
      const ok = useGameStore.getState().claimMission('unlock-z8');
      assert(ok, 'claimMission(unlock-z8) should succeed');
      const achDelta = getAchievementNaDelta(achBefore, useGameStore.getState().unlockedAchievements);
      const delta = useGameStore.getState().naBalance - before;
      assertEqual(delta, missionO.reward_na + 1 + achDelta, 'naBalance delta (mission + atom discovery)');
    },
  },
  {
    id: 'T1-F1-03',
    tier: 1,
    feature: 'F1',
    title: 'Claiming period gate gate-p1 adds gate reward + 1 Nₐ for Helium (Z=2)',
    run: () => {
      resetStoreClean();
      const h2 = MOLECULE_BY_ID.get('h2')!;
      craftMoleculeOnWorkbench(h2);
      const gateP1 = MISSIONS.find((m) => m.id === 'gate-p1')!;
      const achBefore = useGameStore.getState().unlockedAchievements;
      const before = useGameStore.getState().naBalance;
      const ok = useGameStore.getState().claimMission('gate-p1');
      assert(ok, 'gate-p1 should claim cleanly');
      const achDelta = getAchievementNaDelta(achBefore, useGameStore.getState().unlockedAchievements);
      const delta = useGameStore.getState().naBalance - before;
      const atomNa = getExport<number>(progression, 'ATOM_DISCOVERY_NA');
      assertEqual(atomNa, 1, 'ATOM_DISCOVERY_NA');
      assertEqual(delta, gateP1.reward_na + 1 + achDelta, 'gate-p1 delta should include +1 Nₐ for He (+ achievement delta)');
    },
  },
  {
    id: 'T1-F1-04',
    tier: 1,
    feature: 'F1',
    title: 'Claiming mission when reward atom already unlocked does NOT double-award atom Nₐ',
    run: () => {
      resetStoreClean();
      const h2 = MOLECULE_BY_ID.get('h2')!;
      craftMoleculeOnWorkbench(h2);
      useGameStore.getState().claimMission('gate-p1');
      // Pre-unlock Z=8 artificially before claiming unlock-z8
      useGameStore.setState((s) => ({ unlockedAtoms: [...s.unlockedAtoms, 8] }));
      const missionO = MISSIONS.find((m) => m.id === 'unlock-z8')!;
      const achBefore = useGameStore.getState().unlockedAchievements;
      const before = useGameStore.getState().naBalance;
      const ok = useGameStore.getState().claimMission('unlock-z8');
      assert(ok, 'unlock-z8 should claim cleanly');
      const achDelta = getAchievementNaDelta(achBefore, useGameStore.getState().unlockedAchievements);
      const atomNa = getExport<number>(progression, 'ATOM_DISCOVERY_NA');
      assertEqual(atomNa, 1, 'ATOM_DISCOVERY_NA must be defined as 1');
      assertEqual(
        useGameStore.getState().naBalance - before,
        missionO.reward_na + achDelta,
        'no extra atom discovery Nₐ when atom already unlocked'
      );
    },
  },
  {
    id: 'T1-F1-05',
    tier: 1,
    feature: 'F1',
    title: 'Sequential atom unlocks (He, O, C) each grant +1 Nₐ atom discovery bonus',
    run: () => {
      resetStoreClean();
      const atomNa = getExport<number>(progression, 'ATOM_DISCOVERY_NA');
      assertEqual(atomNa, 1, 'ATOM_DISCOVERY_NA');

      craftMoleculeOnWorkbench(MOLECULE_BY_ID.get('h2')!);
      const a1 = useGameStore.getState().unlockedAchievements;
      const b1 = useGameStore.getState().naBalance;
      useGameStore.getState().claimMission('gate-p1');
      const m1 = MISSIONS.find((m) => m.id === 'gate-p1')!;
      const d1 = getAchievementNaDelta(a1, useGameStore.getState().unlockedAchievements);
      assertEqual(useGameStore.getState().naBalance - b1, m1.reward_na + 1 + d1, 'He unlock');

      const a2 = useGameStore.getState().unlockedAchievements;
      const b2 = useGameStore.getState().naBalance;
      useGameStore.getState().claimMission('unlock-z8');
      const m2 = MISSIONS.find((m) => m.id === 'unlock-z8')!;
      const d2 = getAchievementNaDelta(a2, useGameStore.getState().unlockedAchievements);
      assertEqual(useGameStore.getState().naBalance - b2, m2.reward_na + 1 + d2, 'O unlock');

      craftMoleculeOnWorkbench(MOLECULE_BY_ID.get('h2o')!);
      const a3 = useGameStore.getState().unlockedAchievements;
      const b3 = useGameStore.getState().naBalance;
      useGameStore.getState().claimMission('unlock-z6');
      const m3 = MISSIONS.find((m) => m.id === 'unlock-z6')!;
      const d3 = getAchievementNaDelta(a3, useGameStore.getState().unlockedAchievements);
      assertEqual(useGameStore.getState().naBalance - b3, m3.reward_na + 1 + d3, 'C unlock');
    },
  },

  // =========================================================================
  // F2: Mission (1/3/5/10 Nₐ) & Tier/Palier (20 Nₐ) rewards
  // =========================================================================
  {
    id: 'T1-F2-01',
    tier: 1,
    feature: 'F2',
    title: 'All non-gate missions have reward_na strictly in {1, 3, 5, 10}',
    run: () => {
      const allowed = new Set([1, 3, 5, 10]);
      const regular = MISSIONS.filter((m) => !m.is_period_gate);
      assertGreaterOrEqual(regular.length, 100, 'regular missions count');
      const bad = regular.filter((m) => !allowed.has(m.reward_na));
      assertEqual(
        bad.length,
        0,
        `Non-gate missions must have reward_na in {1,3,5,10}; invalid: ${bad
          .slice(0, 5)
          .map((m) => `${m.id}=${m.reward_na}`)
          .join(', ')}`
      );
    },
  },
  {
    id: 'T1-F2-02',
    tier: 1,
    feature: 'F2',
    title: 'All 7 period-gate missions (palier) award exactly 20 Nₐ',
    run: () => {
      const gates = MISSIONS.filter((m) => m.is_period_gate);
      assertEqual(gates.length, 7, 'number of period gates');
      for (const g of gates) {
        assertEqual(g.reward_na, 20, `Gate ${g.id} reward_na`);
      }
    },
  },
  {
    id: 'T1-F2-03',
    tier: 1,
    feature: 'F2',
    title: 'Difficulty tiers 1, 3, 5, 10 Nₐ are all used and scale with progression period',
    run: () => {
      const regular = MISSIONS.filter((m) => !m.is_period_gate);
      const distinct = new Set(regular.map((m) => m.reward_na));
      for (const val of [1, 3, 5, 10]) {
        assert(distinct.has(val), `Expected at least one regular mission with reward_na=${val}`);
      }
      const p2 = regular.filter((m) => m.required_period === 2);
      const p7 = regular.filter((m) => m.required_period === 7);
      const avgP2 = p2.reduce((s, m) => s + m.reward_na, 0) / p2.length;
      const avgP7 = p7.reduce((s, m) => s + m.reward_na, 0) / p7.length;
      assert(avgP7 > avgP2, `Expected Period 7 avg (${avgP7.toFixed(2)}) > Period 2 avg (${avgP2.toFixed(2)})`);
    },
  },
  {
    id: 'T1-F2-04',
    tier: 1,
    feature: 'F2',
    title: 'Claiming Period 2 non-gate mission grants calibrated reward_na in {1,3,5,10}',
    run: () => {
      resetStoreClean();
      unlockThroughPeriod1();
      const m = MISSIONS.find((x) => x.id === 'unlock-z8')!;
      assert(new Set([1, 3, 5, 10]).has(m.reward_na), `unlock-z8 reward_na=${m.reward_na} not in {1,3,5,10}`);
      const achBefore = useGameStore.getState().unlockedAchievements;
      const before = useGameStore.getState().naBalance;
      assert(useGameStore.getState().claimMission('unlock-z8'), 'claim unlock-z8');
      const achDelta = getAchievementNaDelta(achBefore, useGameStore.getState().unlockedAchievements);
      const atomNa = getExport<number>(progression, 'ATOM_DISCOVERY_NA') ?? 0;
      assertEqual(useGameStore.getState().naBalance - before, m.reward_na + atomNa + achDelta);
    },
  },
  {
    id: 'T1-F2-05',
    tier: 1,
    feature: 'F2',
    title: 'Claiming Period 2 gate (gate-p2, Neon) awards 20 Nₐ gate reward (+1 atom)',
    run: () => {
      resetStoreClean();
      const gateP2 = MISSIONS.find((m) => m.id === 'gate-p2')!;
      assertEqual(gateP2.reward_na, 20, 'gate-p2 reward_na');
      const target = gateP2.params_json.targetCount ?? 10;
      const p2Atoms = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      const p2AtomSet = new Set(p2Atoms);
      const p2Craftable = MOLECULES.filter(
        (m) =>
          !m.is_ion &&
          m.min_period_required <= 2 &&
          Object.keys(m.atom_composition).every((zStr) => p2AtomSet.has(Number(zStr)))
      );
      assertGreaterOrEqual(
        p2Craftable.length,
        target,
        `Need >= ${target} Period 2 craftable molecules for gate-p2 (found ${p2Craftable.length})`
      );
      const p2Mols = p2Craftable.slice(0, target);
      const discovered: Record<string, { moleculeId: string; discoveredAt: string; discoveredVia: 'sandbox' }> = {};
      for (const m of p2Mols) {
        discovered[m.id] = { moleculeId: m.id, discoveredAt: new Date().toISOString(), discoveredVia: 'sandbox' };
      }
      useGameStore.setState({ unlockedAtoms: p2Atoms, discoveredMolecules: discovered });
      const achBefore = useGameStore.getState().unlockedAchievements;
      const before = useGameStore.getState().naBalance;
      assert(useGameStore.getState().claimMission('gate-p2'), 'claim gate-p2');
      const achDelta = getAchievementNaDelta(achBefore, useGameStore.getState().unlockedAchievements);
      const atomNa = getExport<number>(progression, 'ATOM_DISCOVERY_NA');
      assertEqual(atomNa, 1, 'ATOM_DISCOVERY_NA');
      assertEqual(useGameStore.getState().naBalance - before, 20 + 1 + achDelta);
    },
  },

  // =========================================================================
  // F3: Coherent calibration of other Nₐ rewards
  // =========================================================================
  {
    id: 'T1-F3-01',
    tier: 1,
    feature: 'F3',
    title: 'MOLECULES reward_na calibrated coherently (1..15 Nₐ, tier 1 <= 5, monotonic by tier)',
    run: () => {
      for (const m of MOLECULES) {
        assert(Number.isInteger(m.reward_na) && m.reward_na >= 1, `${m.id} reward_na >= 1`);
        assertLessOrEqual(m.reward_na, 15, `${m.id} reward_na <= 15`);
      }
      const h2 = MOLECULE_BY_ID.get('h2')!;
      assertLessOrEqual(h2.reward_na, 5, 'h2 reward_na <= 5');
      const tier1 = MOLECULES.filter((m) => m.difficulty_tier === 1);
      const tier45 = MOLECULES.filter((m) => m.difficulty_tier >= 4);
      const avg1 = tier1.reduce((s, m) => s + m.reward_na, 0) / tier1.length;
      const avg45 = tier45.reduce((s, m) => s + m.reward_na, 0) / tier45.length;
      assert(avg45 >= avg1, `Tier 4-5 avg (${avg45.toFixed(2)}) >= Tier 1 avg (${avg1.toFixed(2)})`);
    },
  },
  {
    id: 'T1-F3-02',
    tier: 1,
    feature: 'F3',
    title: 'DAILY_MOLECULE_REWARD_NA exported, calibrated (5..25), and applied in store daily completion',
    run: () => {
      const dailyNa = getExport<number>(progression, 'DAILY_MOLECULE_REWARD_NA');
      assert(typeof dailyNa === 'number' && Number.isInteger(dailyNa), 'DAILY_MOLECULE_REWARD_NA must be integer');
      assertGreaterOrEqual(dailyNa, 5, 'DAILY_MOLECULE_REWARD_NA >= 5');
      assertLessOrEqual(dailyNa, 25, 'DAILY_MOLECULE_REWARD_NA <= 25');

      resetStoreClean();
      const today = progression.getTodayIsoDate();
      const dailyMol = progression.getDailyMoleculeForDate(today, MOLECULES);
      useGameStore.setState({
        unlockedAtoms: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        difficultyMode: 'simplified',
      });
      const achBefore = useGameStore.getState().unlockedAchievements;
      const before = useGameStore.getState().naBalance;
      craftMoleculeOnWorkbench(dailyMol);
      const achDelta = getAchievementNaDelta(achBefore, useGameStore.getState().unlockedAchievements);
      const pending = useGameStore.getState().pendingDiscovery;
      assert(pending && pending.isDailyChallenge, 'Daily challenge should trigger');
      assertEqual(pending.rewardNa, dailyMol.reward_na + dailyNa, 'pending.rewardNa');
      assertEqual(
        useGameStore.getState().naBalance - before,
        dailyMol.reward_na + dailyNa + achDelta,
        'naBalance delta matches molecule + daily + newly unlocked achievements'
      );
    },
  },
  {
    id: 'T1-F3-03',
    tier: 1,
    feature: 'F3',
    title: 'DailyMoleculeModal displays calibrated DAILY_MOLECULE_REWARD_NA instead of hardcoded +100 Nₐ',
    run: () => {
      const dailyNa = getExport<number>(progression, 'DAILY_MOLECULE_REWARD_NA');
      assert(typeof dailyNa === 'number', 'DAILY_MOLECULE_REWARD_NA must be exported');
      for (const locale of ['fr', 'en'] as const) {
        const html = renderWithStoreState(
          { unlockedAtoms: [1, 2, 6, 7, 8, 10] },
          () => React.createElement(DailyMoleculeModal, { open: true, onClose: () => {} }),
          locale
        );
        assertNotIncludes(html, '+100 Nₐ', `DailyMoleculeModal (${locale}) must not hardcode +100 Nₐ`);
        assertIncludes(html, `+${dailyNa}`, `DailyMoleculeModal (${locale}) should show +${dailyNa}`);
      }
    },
  },
  {
    id: 'T1-F3-04',
    tier: 1,
    feature: 'F3',
    title: 'QUIZ_3D_REWARD_NA exported from progression and calibrated coherently (1..20 Nₐ)',
    run: () => {
      const quizNa = getExport<number>(progression, 'QUIZ_3D_REWARD_NA');
      assert(typeof quizNa === 'number' && Number.isInteger(quizNa), 'QUIZ_3D_REWARD_NA must be integer');
      assertGreaterOrEqual(quizNa, 1, 'QUIZ_3D_REWARD_NA >= 1');
      assertLessOrEqual(quizNa, 20, 'QUIZ_3D_REWARD_NA <= 20');
    },
  },
  {
    id: 'T1-F3-05',
    tier: 1,
    feature: 'F3',
    title: 'ACHIEVEMENTS reward_na and starting naBalance calibrated coherently with R1',
    run: () => {
      resetStoreClean();
      const startNa = useGameStore.getState().naBalance;
      assert(Number.isInteger(startNa) && startNa >= 0 && startNa <= 30, `starting naBalance=${startNa}`);
      for (const ach of ACHIEVEMENTS) {
        assert(Number.isInteger(ach.reward_na) && ach.reward_na >= 1, `${ach.id} reward_na >= 1`);
        if (ach.is_noble_badge || ach.id === 'ach-mendeleev') {
          assertLessOrEqual(ach.reward_na, 50, `Mastery/Noble badge ${ach.id} reward_na <= 50`);
        } else {
          assertLessOrEqual(ach.reward_na, 35, `Achievement ${ach.id} reward_na <= 35`);
        }
      }
    },
  },

  // =========================================================================
  // F4: Hint costs unchanged (10/20/35 Nₐ) & passive interval doubled (6 min)
  // =========================================================================
  {
    id: 'T1-F4-01',
    tier: 1,
    feature: 'F4',
    title: 'HINT_COSTS remains unchanged at { 1: 10, 2: 20, 3: 35 }',
    run: () => {
      assertDeepEqual(progression.HINT_COSTS, { 1: 10, 2: 20, 3: 35 }, 'HINT_COSTS');
    },
  },
  {
    id: 'T1-F4-02',
    tier: 1,
    feature: 'F4',
    title: 'PASSIVE_NA_INTERVAL_MS doubled to 6 minutes (360_000 ms)',
    run: () => {
      assertEqual(progression.PASSIVE_NA_INTERVAL_MS, 6 * 60 * 1000, 'PASSIVE_NA_INTERVAL_MS');
      assertEqual(progression.PASSIVE_NA_STEP, 5, 'PASSIVE_NA_STEP');
      assertEqual(progression.PASSIVE_NA_CAP, 30, 'PASSIVE_NA_CAP');
    },
  },
  {
    id: 'T1-F4-03',
    tier: 1,
    feature: 'F4',
    title: 'FREE_HINT_COOLDOWN_MS remains 5 minutes (300_000 ms)',
    run: () => {
      assertEqual(progression.FREE_HINT_COOLDOWN_MS, 5 * 60 * 1000, 'FREE_HINT_COOLDOWN_MS');
    },
  },
  {
    id: 'T1-F4-04',
    tier: 1,
    feature: 'F4',
    title: 'calculatePassiveNaAvailable returns 0 at 3 min and 5 at 6 min',
    run: () => {
      const base = 1_700_000_000_000;
      const iso = new Date(base).toISOString();
      assertEqual(progression.calculatePassiveNaAvailable(iso, base + 3 * 60 * 1000), 0, '3 min should give 0 Nₐ');
      assertEqual(progression.calculatePassiveNaAvailable(iso, base + 6 * 60 * 1000), 5, '6 min should give 5 Nₐ');
      assertEqual(progression.calculatePassiveNaAvailable(iso, base + 12 * 60 * 1000), 10, '12 min should give 10 Nₐ');
    },
  },
  {
    id: 'T1-F4-05',
    tier: 1,
    feature: 'F4',
    title: 'Store hint purchase deducts 10/20/35 Nₐ and claimPassiveNa uses doubled 6-min interval',
    run: () => {
      resetStoreClean();
      useGameStore.setState({ naBalance: 100 });
      useGameStore.getState().ensureHintTarget();
      assert(useGameStore.getState().unlockNextHintTier(false), 'tier 1 unlock');
      assertEqual(useGameStore.getState().naBalance, 90, 'after tier 1 (-10)');
      assert(useGameStore.getState().unlockNextHintTier(false), 'tier 2 unlock');
      assertEqual(useGameStore.getState().naBalance, 70, 'after tier 2 (-20)');
      assert(useGameStore.getState().unlockNextHintTier(false), 'tier 3 unlock');
      assertEqual(useGameStore.getState().naBalance, 35, 'after tier 3 (-35)');

      // 4 minutes elapsed -> 0 passive Nₐ under 6-min interval
      useGameStore.setState({ lastPassiveClaimAt: new Date(Date.now() - 4 * 60 * 1000).toISOString() });
      assertEqual(useGameStore.getState().claimPassiveNa(), 0, '4 min should yield 0 passive Nₐ');

      // 7 minutes elapsed -> 5 passive Nₐ
      useGameStore.setState({ lastPassiveClaimAt: new Date(Date.now() - 7 * 60 * 1000).toISOString() });
      assertEqual(useGameStore.getState().claimPassiveNa(), 5, '7 min should yield 5 passive Nₐ');
    },
  },

  // =========================================================================
  // F5: Mobile toolbar button swap (erase vs trash)
  // =========================================================================
  {
    id: 'T1-F5-01',
    tier: 1,
    feature: 'F5',
    title: 'LabToolbar renders role="toolbar" with both erase and trash buttons in FR & EN',
    run: () => {
      for (const locale of ['fr', 'en'] as const) {
        const html = renderWithStoreState({}, () => React.createElement(LabToolbar, { onOpenHints: () => {} }), locale);
        assertIncludes(html, 'role="toolbar"', 'toolbar role');
        const info = analyzeToolbarEraseTrashOrder(html);
        assertGreaterOrEqual(info.eraseButtons.length, 1, `erase button in ${locale}`);
        assertGreaterOrEqual(info.trashButtons.length, 1, `trash button in ${locale}`);
      }
    },
  },
  {
    id: 'T1-F5-02',
    tier: 1,
    feature: 'F5',
    title: 'Mobile view swaps erase and trash buttons (trash positioned before erase on mobile)',
    run: () => {
      const html = renderWithStoreState({}, () => React.createElement(LabToolbar, { onOpenHints: () => {} }), 'fr');
      const info = analyzeToolbarEraseTrashOrder(html);
      assert(
        info.mobileTrashBeforeErase,
        'Mobile LabToolbar must position trash before erase (via CSS order-* or responsive mobile-only buttons)'
      );
    },
  },
  {
    id: 'T1-F5-03',
    tier: 1,
    feature: 'F5',
    title: 'Desktop view preserves original order (erase before trash at sm+/md+)',
    run: () => {
      const html = renderWithStoreState({}, () => React.createElement(LabToolbar, { onOpenHints: () => {} }), 'fr');
      const info = analyzeToolbarEraseTrashOrder(html);
      assert(
        info.desktopEraseBeforeTrash,
        'Desktop LabToolbar must preserve erase before trash (via sm:order-* or responsive desktop buttons)'
      );
    },
  },
  {
    id: 'T1-F5-04',
    tier: 1,
    feature: 'F5',
    title: 'Erase button aria-pressed reflects activeTool === "erase"',
    run: () => {
      const htmlIdle = renderWithStoreState(
        { activeTool: 'place' },
        () => React.createElement(LabToolbar, { onOpenHints: () => {} }),
        'fr'
      );
      const htmlErase = renderWithStoreState(
        { activeTool: 'erase' },
        () => React.createElement(LabToolbar, { onOpenHints: () => {} }),
        'fr'
      );
      const infoIdle = analyzeToolbarEraseTrashOrder(htmlIdle);
      const infoErase = analyzeToolbarEraseTrashOrder(htmlErase);
      assert(infoIdle.eraseButtons.every((b) => /aria-pressed="false"/.test(b.openTag)), 'erase unpressed when place');
      assert(infoErase.eraseButtons.every((b) => /aria-pressed="true"/.test(b.openTag)), 'erase pressed when erase');
    },
  },
  {
    id: 'T1-F5-05',
    tier: 1,
    feature: 'F5',
    title: 'Trash button aria-disabled tracks empty vs populated workbench',
    run: () => {
      const htmlEmpty = renderWithStoreState(
        { nodes: [], charge: 0 },
        () => React.createElement(LabToolbar, { onOpenHints: () => {} }),
        'fr'
      );
      const htmlFilled = renderWithStoreState(
        { nodes: [{ id: 'a', atomicNumber: 1, symbol: 'H', position: [0, 0, 0] }], charge: 0 },
        () => React.createElement(LabToolbar, { onOpenHints: () => {} }),
        'fr'
      );
      const emptyInfo = analyzeToolbarEraseTrashOrder(htmlEmpty);
      const filledInfo = analyzeToolbarEraseTrashOrder(htmlFilled);
      assert(emptyInfo.trashButtons.every((b) => /aria-disabled="true"/.test(b.openTag)), 'trash disabled when empty');
      assert(filledInfo.trashButtons.every((b) => /aria-disabled="false"/.test(b.openTag)), 'trash enabled when populated');
    },
  },

  // =========================================================================
  // F6: OnboardingModal rendered & triggered when !hasChosenDifficulty
  // =========================================================================
  {
    id: 'T1-F6-01',
    tier: 1,
    feature: 'F6',
    title: 'Fresh store and resetAllProgress() both leave hasChosenDifficulty === false',
    run: () => {
      resetStoreClean();
      assertEqual(useGameStore.getState().hasChosenDifficulty, false, 'initial hasChosenDifficulty');
      useGameStore.getState().chooseDifficulty('strict');
      assertEqual(useGameStore.getState().hasChosenDifficulty, true);
      useGameStore.getState().resetAllProgress();
      assertEqual(useGameStore.getState().hasChosenDifficulty, false, 'after resetAllProgress');
    },
  },
  {
    id: 'T1-F6-02',
    tier: 1,
    feature: 'F6',
    title: 'OnboardingModal renders non-dismissible <dialog> with mode options & start CTA in FR',
    run: () => {
      const html = renderWithStoreState(
        { hasChosenDifficulty: false },
        () => React.createElement(OnboardingModal),
        'fr'
      );
      const dialogs = extractTags(html, 'dialog');
      assertEqual(dialogs.length, 1, 'dialog count');
      assertIncludes(dialogs[0], 'closedby="none"', 'non-dismissible dialog');
      assertNotIncludes(html, 'Fermer la fenêtre', 'no close button on onboarding');
      assertIncludes(html, 'Mode Découverte (Simplifié)');
      assertIncludes(html, 'Mode Chimiste (Strict)');
      assertIncludes(html, 'Entrer au laboratoire');
    },
  },
  {
    id: 'T1-F6-03',
    tier: 1,
    feature: 'F6',
    title: 'OnboardingModal renders localized mode options & start CTA in EN',
    run: () => {
      const html = renderWithStoreState(
        { hasChosenDifficulty: false },
        () => React.createElement(OnboardingModal),
        'en'
      );
      assertIncludes(html, 'Discovery Mode (Simplified)');
      assertIncludes(html, 'Chemist Mode (Strict)');
      assertIncludes(html, 'Enter the lab');
    },
  },
  {
    id: 'T1-F6-04',
    tier: 1,
    feature: 'F6',
    title: 'App mounts OnboardingModal on initial session (!hasChosenDifficulty)',
    run: () => {
      const html = renderWithStoreState(
        { hasChosenDifficulty: false, activeView: 'lab' },
        () => React.createElement(App),
        'fr'
      );
      assertIncludes(html, 'closedby="none"', 'App renders non-dismissible OnboardingModal dialog');
      assertIncludes(html, 'Entrer au laboratoire');
    },
  },
  {
    id: 'T1-F6-05',
    tier: 1,
    feature: 'F6',
    title: 'chooseDifficulty updates difficultyMode & hasChosenDifficulty, persisted in export/import',
    run: () => {
      resetStoreClean();
      useGameStore.getState().chooseDifficulty('strict');
      assertEqual(useGameStore.getState().hasChosenDifficulty, true);
      assertEqual(useGameStore.getState().difficultyMode, 'strict');
      const saveJson = useGameStore.getState().exportSaveData();
      useGameStore.getState().resetAllProgress();
      assertEqual(useGameStore.getState().hasChosenDifficulty, false);
      const res = useGameStore.getState().importSaveData(saveJson);
      assert(res.ok, 'importSaveData ok');
      assertEqual(useGameStore.getState().hasChosenDifficulty, true);
      assertEqual(useGameStore.getState().difficultyMode, 'strict');
    },
  },

  // =========================================================================
  // F7: Placeholder cleanup FR/EN (keep non-placeholder ex:/e.g.)
  // =========================================================================
  {
    id: 'T1-F7-01',
    tier: 1,
    feature: 'F7',
    title: 'All *placeholder* keys in fr.json & en.json contain zero example mentions',
    run: () => {
      const fr = readJsonFromSrc<Record<string, unknown>>('i18n/fr.json');
      const en = readJsonFromSrc<Record<string, unknown>>('i18n/en.json');
      const collectPlaceholders = (obj: unknown, prefix = ''): { key: string; val: string }[] => {
        if (!obj || typeof obj !== 'object') return [];
        const out: { key: string; val: string }[] = [];
        for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
          const path = prefix ? `${prefix}.${k}` : k;
          if (typeof v === 'string' && /placeholder/i.test(k)) {
            out.push({ key: path, val: v });
          } else if (v && typeof v === 'object') {
            out.push(...collectPlaceholders(v, path));
          }
        }
        return out;
      };
      const frPh = collectPlaceholders(fr);
      const enPh = collectPlaceholders(en);
      assertGreaterOrEqual(frPh.length, 2, 'at least 2 placeholder keys in fr.json');
      assertEqual(frPh.length, enPh.length, 'FR/EN placeholder key parity');
      for (const { key, val } of [...frPh, ...enPh]) {
        assert(val.trim().length > 0, `${key} should be non-empty`);
        assertNotMatch(val, EXAMPLE_MENTION_PATTERN, `Placeholder ${key}=${JSON.stringify(val)}`);
      }
    },
  },
  {
    id: 'T1-F7-02',
    tier: 1,
    feature: 'F7',
    title: 'AtomDock search <input placeholder> in FR & EN has zero example mentions',
    run: () => {
      for (const locale of ['fr', 'en'] as const) {
        const html = renderWithStoreState(
          { unlockedAtoms: [1, 2, 6, 7, 8, 9] },
          () => React.createElement(AtomDock, { onDragAtomChange: () => {} }),
          locale
        );
        const inputs = extractInputs(html);
        assertGreaterOrEqual(inputs.length, 1, `AtomDock input in ${locale}`);
        for (const inp of inputs) {
          assert(inp.placeholder && inp.placeholder.trim().length > 0, 'non-empty placeholder');
          assertNotMatch(inp.placeholder, EXAMPLE_MENTION_PATTERN, `AtomDock (${locale})`);
        }
      }
    },
  },
  {
    id: 'T1-F7-03',
    tier: 1,
    feature: 'F7',
    title: 'CodexView search <input placeholder> in FR & EN has zero example mentions',
    run: () => {
      for (const locale of ['fr', 'en'] as const) {
        const html = renderWithStoreState({}, () => React.createElement(CodexView), locale);
        const inputs = extractInputs(html);
        assertGreaterOrEqual(inputs.length, 1, `CodexView input in ${locale}`);
        for (const inp of inputs) {
          assert(inp.placeholder && inp.placeholder.trim().length > 0, 'non-empty placeholder');
          assertNotMatch(inp.placeholder, EXAMPLE_MENTION_PATTERN, `CodexView (${locale})`);
        }
      }
    },
  },
  {
    id: 'T1-F7-04',
    tier: 1,
    feature: 'F7',
    title: 'Any Quiz 3D <input placeholder> rendered in FR & EN has zero example mentions',
    run: async () => {
      const quizMod = await discoverQuizComponent();
      if (!quizMod) {
        // Also ensure baseline placeholders in fr/en are checked; fail only if Quiz isn't implemented yet or check App
        assert(quizMod !== null, 'Quiz 3D component expected for placeholder audit');
      }
      for (const locale of ['fr', 'en'] as const) {
        const html = renderWithStoreState(
          { unlockedAtoms: [1, 2, 6, 7, 8] },
          () => React.createElement(quizMod.Component, { open: true, onClose: () => {} }),
          locale
        );
        const inputs = extractInputs(html);
        assertGreaterOrEqual(inputs.length, 1, `Quiz input in ${locale}`);
        for (const inp of inputs) {
          if (inp.placeholder !== undefined) {
            assertNotMatch(inp.placeholder, EXAMPLE_MENTION_PATTERN, `Quiz (${locale})`);
          }
        }
      }
    },
  },
  {
    id: 'T1-F7-05',
    tier: 1,
    feature: 'F7',
    title: 'Non-placeholder explanatory ex: texts in MISSIONS & MissionsView are preserved',
    run: () => {
      const missionsWithEx = MISSIONS.filter((m) => /\(ex\s*:/i.test(m.description_fr));
      assertGreaterOrEqual(missionsWithEx.length, 3, 'Missions Z=15/16/17 retain explanatory (ex: ...)');
      const html = renderWithStoreState(
        { unlockedAtoms: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
        () => React.createElement(MissionsView),
        'fr'
      );
      assertIncludes(html, 'ex:', 'MissionsView still displays non-placeholder ex: hints');
    },
  },

  // =========================================================================
  // F8: Codex default hide discovered + filter toggle button
  // =========================================================================
  {
    id: 'T1-F8-01',
    tier: 1,
    feature: 'F8',
    title: 'CodexView hides discovered molecules by default when opened (FR)',
    run: () => {
      const disc = {
        h2: { moleculeId: 'h2', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
        h2o: { moleculeId: 'h2o', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
        ch4: { moleculeId: 'ch4', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
      };
      const html = renderWithStoreState(
        { unlockedAtoms: [1, 2, 6, 8], discoveredMolecules: disc },
        () => React.createElement(CodexView),
        'fr'
      );
      assertNotIncludes(html, '>Dihydrogène<', 'h2 card hidden by default');
      assertNotIncludes(html, '>Eau<', 'h2o card hidden by default');
      assertNotIncludes(html, '>Méthane<', 'ch4 card hidden by default');
      assertIncludes(html, '>???<', 'undiscovered cards remain visible');
    },
  },
  {
    id: 'T1-F8-02',
    tier: 1,
    feature: 'F8',
    title: 'CodexView hides discovered molecules by default when opened (EN)',
    run: () => {
      const disc = {
        h2: { moleculeId: 'h2', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
        h2o: { moleculeId: 'h2o', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
      };
      const html = renderWithStoreState(
        { unlockedAtoms: [1, 2, 6, 8], discoveredMolecules: disc },
        () => React.createElement(CodexView),
        'en'
      );
      assertNotIncludes(html, '>Hydrogen gas<', 'h2 EN card hidden by default');
      assertNotIncludes(html, '>Water<', 'h2o EN card hidden by default');
      assertIncludes(html, '>???<', 'undiscovered cards visible in EN');
    },
  },
  {
    id: 'T1-F8-03',
    tier: 1,
    feature: 'F8',
    title: 'CodexView subtitle keeps accurate discovered / total count while discovered cards hidden',
    run: () => {
      const disc = {
        h2: { moleculeId: 'h2', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
        h2o: { moleculeId: 'h2o', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
        ch4: { moleculeId: 'ch4', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
      };
      const html = renderWithStoreState(
        { discoveredMolecules: disc },
        () => React.createElement(CodexView),
        'fr'
      );
      assertIncludes(html, `3 / ${MOLECULES.length}`, 'Codex subtitle total count');
    },
  },
  {
    id: 'T1-F8-04',
    tier: 1,
    feature: 'F8',
    title: 'CodexView hides discovered molecules by default and provides a dedicated filter toggle button',
    run: () => {
      for (const locale of ['fr', 'en'] as const) {
        const html = renderWithStoreState(
          {
            discoveredMolecules: {
              h2: { moleculeId: 'h2', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
              h2o: { moleculeId: 'h2o', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
            },
          },
          () => React.createElement(CodexView),
          locale
        );
        // 1. Default view must hide discovered cards (fails on unmodified baseline)
        assertNotIncludes(
          html,
          locale === 'fr' ? '>Dihydrogène<' : '>Hydrogen gas<',
          `h2 must be hidden by default in ${locale}`
        );
        assertNotIncludes(
          html,
          locale === 'fr' ? '>Eau<' : '>Water<',
          `h2o must be hidden by default in ${locale}`
        );

        // 2. Must expose a dedicated show/hide-discovered toggle button (distinct from the plain "Découvertes"/"Discovered" tab)
        const buttons = extractButtons(html);
        const toggleBtn = buttons.find((b) => {
          const textOnly = b.text.trim();
          if (/^(découvertes|discovered)$/i.test(textOnly)) return false;
          const haystack = `${b.text} ${b.ariaLabel ?? ''} ${b.title ?? ''}`;
          return /(afficher|montrer|voir|inclure|masquer|cacher).*(découvert|trouvé)|(?:show|reveal|include|hide).*(discovered|found)/i.test(
            haystack
          );
        });
        assert(
          toggleBtn,
          `Expected a dedicated show/hide-discovered filter toggle button (not just the plain "Découvertes"/"Discovered" tab) in ${locale}`
        );
        const isHideLabel = /(masquer|cacher|hide)/i.test(
          `${toggleBtn.text} ${toggleBtn.ariaLabel ?? ''} ${toggleBtn.title ?? ''}`
        );
        if (!isHideLabel) {
          assertIncludes(toggleBtn.openTag, 'aria-pressed="false"', 'show-discovered toggle off by default');
        } else {
          assert(/aria-pressed="(true|false)"/.test(toggleBtn.openTag), 'hide-discovered toggle has aria-pressed');
        }
      }
    },
  },
  {
    id: 'T1-F8-05',
    tier: 1,
    feature: 'F8',
    title: 'CodexView with 0 discovered molecules displays undiscovered cards cleanly without discovered cards',
    run: () => {
      const html = renderWithStoreState(
        { discoveredMolecules: {} },
        () => React.createElement(CodexView),
        'fr'
      );
      assertIncludes(html, `0 / ${MOLECULES.length}`);
      assertIncludes(html, '>???<');
      assertNotIncludes(html, '>Dihydrogène<');
    },
  },

  // =========================================================================
  // F9: Codex isomer family <details> menus closed by default
  // =========================================================================
  {
    id: 'T1-F9-01',
    tier: 1,
    feature: 'F9',
    title: 'All <details> isomer accordions are closed by default when 0 molecules discovered',
    run: () => {
      const html = renderWithStoreState(
        { discoveredMolecules: {} },
        () => React.createElement(CodexView),
        'fr'
      );
      const details = extractTags(html, 'details');
      assertGreaterOrEqual(details.length, 3, 'isomer accordions present');
      for (const d of details) {
        assertNotMatch(d, /\bopen\b/i, `Accordion must not have open attr: ${d}`);
      }
    },
  },
  {
    id: 'T1-F9-02',
    tier: 1,
    feature: 'F9',
    title: 'Partial isomer family (ethanol discovered, dimethyl-ether undiscovered) keeps <details> closed (FR)',
    run: () => {
      const disc = {
        ethanol: { moleculeId: 'ethanol', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
      };
      const html = renderWithStoreState(
        { discoveredMolecules: disc },
        () => React.createElement(CodexView),
        'fr'
      );
      const details = extractTags(html, 'details');
      assertGreaterOrEqual(details.length, 3, 'isomer accordions present');
      for (const d of details) {
        assertNotMatch(d, /\bopen\b/i, `Partial isomer accordion must stay closed: ${d}`);
      }
    },
  },
  {
    id: 'T1-F9-03',
    tier: 1,
    feature: 'F9',
    title: 'Partial isomer family keeps <details> closed by default in EN',
    run: () => {
      const disc = {
        ethanol: { moleculeId: 'ethanol', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
      };
      const html = renderWithStoreState(
        { discoveredMolecules: disc },
        () => React.createElement(CodexView),
        'en'
      );
      const details = extractTags(html, 'details');
      assertGreaterOrEqual(details.length, 3);
      for (const d of details) {
        assertNotMatch(d, /\bopen\b/i, `EN isomer accordion must stay closed: ${d}`);
      }
    },
  },
  {
    id: 'T1-F9-04',
    tier: 1,
    feature: 'F9',
    title: 'Multiple partial isomer families keep all <details> closed while showing found ratios',
    run: () => {
      const isomerFamilies = Array.from(
        new Set(MOLECULES.filter((m) => m.isomer_group_key).map((m) => m.isomer_group_key!))
      );
      assertGreaterOrEqual(isomerFamilies.length, 3);
      const disc: Record<string, { moleculeId: string; discoveredAt: string; discoveredVia: 'sandbox' }> = {};
      for (const key of isomerFamilies.slice(0, 3)) {
        const first = MOLECULES.find((m) => m.isomer_group_key === key);
        if (first) {
          disc[first.id] = { moleculeId: first.id, discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' };
        }
      }
      const html = renderWithStoreState(
        { discoveredMolecules: disc },
        () => React.createElement(CodexView),
        'fr'
      );
      const details = extractTags(html, 'details');
      assertGreaterOrEqual(details.length, 3);
      for (const d of details) {
        assertNotMatch(d, /\bopen\b/i, 'All isomer accordions closed');
      }
      assertIncludes(html, '1 / ', 'foundRatio badge shown');
    },
  },
  {
    id: 'T1-F9-05',
    tier: 1,
    feature: 'F9',
    title: 'Accordion <summary> elements contain no heading tags (WCAG accordion compliance)',
    run: () => {
      const html = renderWithStoreState({}, () => React.createElement(CodexView), 'fr');
      const summaries = html.match(/<summary>[\s\S]*?<\/summary>/gi) ?? [];
      assertGreaterOrEqual(summaries.length, 3);
      for (const s of summaries) {
        assertNotMatch(s, /<h[1-6]\b/i, 'No heading inside <summary>');
      }
    },
  },

  // =========================================================================
  // F10: Codex atom selection discovered & missing craftable counts
  // =========================================================================
  {
    id: 'T1-F10-01',
    tier: 1,
    feature: 'F10',
    title: 'CodexView <select id="codex-atom-filter"> lists all unlocked non-noble atoms in FR & EN',
    run: () => {
      const unlocked = [1, 2, 6, 7, 8, 10, 17];
      for (const locale of ['fr', 'en'] as const) {
        const html = renderWithStoreState(
          { unlockedAtoms: unlocked },
          () => React.createElement(CodexView),
          locale
        );
        const opts = extractSelectOptions(html, 'codex-atom-filter');
        const values = opts.map((o) => Number(o.value));
        assertDeepEqual(values, [0, 1, 6, 7, 8, 17], `select options exclude noble gases (${locale})`);
      }
    },
  },
  {
    id: 'T1-F10-02',
    tier: 1,
    feature: 'F10',
    title: 'Codex i18n, progression helper, and rendered atom-filter UI support discovered & missing-craftable counts',
    run: () => {
      assertEqual(typeof progression.isMoleculeCraftable, 'function', 'progression.isMoleculeCraftable exported');

      const fr = readJsonFromSrc<{ codex: Record<string, string> }>('i18n/fr.json');
      const en = readJsonFromSrc<{ codex: Record<string, string> }>('i18n/en.json');

      const frKeys = Object.keys(fr.codex);
      const enKeys = Object.keys(en.codex);
      assertDeepEqual(frKeys.slice().sort(), enKeys.slice().sort(), 'FR/EN codex key parity');

      const atomStatsKeys = frKeys.filter(
        (k) => /atom/i.test(k) && /(craft|missing|manquant|created|found|discov|cree)/i.test(k)
      );
      assertGreaterOrEqual(
        atomStatsKeys.length,
        1,
        'fr.json/en.json codex must define translation keys for atom-selected discovered & missing craftable counts'
      );
      for (const k of atomStatsKeys) {
        assert(
          /\{[a-z0-9_]+\}/i.test(fr.codex[k]) && /\{[a-z0-9_]+\}/i.test(en.codex[k]),
          `codex.${k} must interpolate numeric count(s) in FR & EN`
        );
      }

      for (const locale of ['fr', 'en'] as const) {
        const html = renderWithStoreState(
          {
            unlockedAtoms: [1, 2, 6, 8],
            discoveredMolecules: {
              h2: { moleculeId: 'h2', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
            },
          },
          () => React.createElement(CodexView),
          locale
        );
        const opts = extractSelectOptions(html, 'codex-atom-filter').map((o) => Number(o.value));
        assertDeepEqual(opts, [0, 1, 6, 8], `CodexView atom filter options rendered (${locale})`);
      }
    },
  },
  {
    id: 'T1-F10-03',
    tier: 1,
    feature: 'F10',
    title: 'Period 1 oracle (H only): 0 discovered -> 0 created, 1 missing craftable (H2)',
    run: () => {
      const unlocked = new Set([1]);
      const period = progression.computeCurrentPeriod(unlocked);
      const disc = new Set<string>();
      const withH = MOLECULES.filter((m) => (m.atom_composition[1] ?? 0) > 0);
      const created = withH.filter((m) => disc.has(m.id)).length;
      const missingCraftable = withH.filter(
        (m) => !disc.has(m.id) && progression.isMoleculeCraftable(m, unlocked, period)
      ).length;
      assertEqual(created, 0);
      assertEqual(missingCraftable, 1, 'Only H2 is craftable with [1] in Period 1');
    },
  },
  {
    id: 'T1-F10-04',
    tier: 1,
    feature: 'F10',
    title: 'Period 2 oracle (H, He, C, O): excludes ions when counting missing craftable C-molecules',
    run: () => {
      const unlocked = new Set([1, 2, 6, 8]);
      const period = progression.computeCurrentPeriod(unlocked);
      assertEqual(period, 2);
      const disc = new Set(['ch4', 'co2']);
      const withC = MOLECULES.filter((m) => (m.atom_composition[6] ?? 0) > 0);
      const created = withC.filter((m) => disc.has(m.id)).length;
      const missingCraftable = withC.filter(
        (m) => !disc.has(m.id) && progression.isMoleculeCraftable(m, unlocked, period)
      );
      assertEqual(created, 2);
      assert(missingCraftable.every((m) => !m.is_ion), 'No ions craftable in Period 2');
      assertGreaterOrEqual(missingCraftable.length, 5, 'Multiple neutral C-O-H molecules missing');
    },
  },
  {
    id: 'T1-F10-05',
    tier: 1,
    feature: 'F10',
    title: 'Period 3 oracle (Ne unlocked): includes craftable ions in missing craftable count',
    run: () => {
      const unlocked = new Set([1, 2, 6, 7, 8, 10, 17]);
      const period = progression.computeCurrentPeriod(unlocked);
      assertEqual(period, 3);
      const disc = new Set(['hcl']);
      const withCl = MOLECULES.filter((m) => (m.atom_composition[17] ?? 0) > 0);
      const missingCraftable = withCl.filter(
        (m) => !disc.has(m.id) && progression.isMoleculeCraftable(m, unlocked, period)
      );
      assert(missingCraftable.some((m) => m.is_ion), 'Period 3 includes craftable Cl ions');
      const totalCraftable = withCl.filter((m) =>
        progression.isMoleculeCraftable(m, unlocked, period)
      ).length;
      const created = withCl.filter((m) => disc.has(m.id)).length;
      assertEqual(created + missingCraftable.length, totalCraftable, 'partition exact');
    },
  },

  // =========================================================================
  // F11: Solution / multi-fragment detection & 3D geometry
  // =========================================================================
  {
    id: 'T1-F11-01',
    tier: 1,
    feature: 'F11',
    title: 'chemistry.getConnectedComponents decomposes disconnected multi-fragment graphs',
    run: () => {
      const getCC = getExport<
        (nodes: chemistry.SimpleNode[], edges: chemistry.SimpleEdge[]) => { nodes: chemistry.SimpleNode[]; edges: chemistry.SimpleEdge[] }[]
      >(chemistry, 'getConnectedComponents');
      assert(typeof getCC === 'function', 'chemistry.getConnectedComponents must be exported');

      const nodes: chemistry.SimpleNode[] = [
        { id: 'na', atomicNumber: 11, symbol: 'Na' },
        { id: 'cl', atomicNumber: 17, symbol: 'Cl' },
        { id: 'o', atomicNumber: 8, symbol: 'O' },
        { id: 'h1', atomicNumber: 1, symbol: 'H' },
        { id: 'h2', atomicNumber: 1, symbol: 'H' },
      ];
      const edges: chemistry.SimpleEdge[] = [
        { id: 'e1', source: 'o', target: 'h1', order: 1 },
        { id: 'e2', source: 'o', target: 'h2', order: 1 },
      ];
      const comps = getCC(nodes, edges);
      assertEqual(comps.length, 3, 'Na + Cl + H2O = 3 connected components');
      const sizes = comps.map((c) => c.nodes.length).sort((a, b) => a - b);
      assertDeepEqual(sizes, [1, 1, 3]);
    },
  },
  {
    id: 'T1-F11-02',
    tier: 1,
    feature: 'F11',
    title: 'deduceBondOrders & saturateWithHydrogens work per component on multi-fragment graphs',
    run: () => {
      const getCC = getExport<unknown>(chemistry, 'getConnectedComponents');
      assert(typeof getCC === 'function', 'getConnectedComponents required for multi-fragment support');

      // Fragment 1: C=O (CO2: O-C-O), Fragment 2: O-O (O2)
      const nodes: chemistry.SimpleNode[] = [
        { id: 'c', atomicNumber: 6, symbol: 'C' },
        { id: 'o1', atomicNumber: 8, symbol: 'O' },
        { id: 'o2', atomicNumber: 8, symbol: 'O' },
        { id: 'o3', atomicNumber: 8, symbol: 'O' },
        { id: 'o4', atomicNumber: 8, symbol: 'O' },
      ];
      const edges: chemistry.SimpleEdge[] = [
        { id: 'e1', source: 'c', target: 'o1', order: 1 },
        { id: 'e2', source: 'c', target: 'o2', order: 1 },
        { id: 'e3', source: 'o3', target: 'o4', order: 1 },
      ];
      const deduced = chemistry.deduceBondOrders(nodes, edges, 0);
      const o2Edge = deduced.find((e) => e.id === 'e3');
      assertEqual(o2Edge?.order, 2, 'O2 fragment should deduce double bond');
      const coEdges = deduced.filter((e) => e.id === 'e1' || e.id === 'e2');
      assert(coEdges.every((e) => e.order === 2), 'CO2 fragment should deduce C=O double bonds');
    },
  },
  {
    id: 'T1-F11-03',
    tier: 1,
    feature: 'F11',
    title: 'computeCanonicalGraphHash is permutation-invariant for multi-fragment solutions and distinguishes counts',
    run: () => {
      const getCC = getExport<unknown>(chemistry, 'getConnectedComponents');
      assert(typeof getCC === 'function', 'getConnectedComponents required');

      const nodesA: chemistry.SimpleNode[] = [
        { id: 'o1', atomicNumber: 8, symbol: 'O' },
        { id: 'h1', atomicNumber: 1, symbol: 'H' },
        { id: 'h2', atomicNumber: 1, symbol: 'H' },
        { id: 'o2', atomicNumber: 8, symbol: 'O' },
        { id: 'h3', atomicNumber: 1, symbol: 'H' },
        { id: 'h4', atomicNumber: 1, symbol: 'H' },
      ];
      const edgesA: chemistry.SimpleEdge[] = [
        { id: 'a1', source: 'o1', target: 'h1', order: 1 },
        { id: 'a2', source: 'o1', target: 'h2', order: 1 },
        { id: 'a3', source: 'o2', target: 'h3', order: 1 },
        { id: 'a4', source: 'o2', target: 'h4', order: 1 },
      ];
      const nodesB = nodesA.slice().reverse();
      const edgesB = edgesA.slice().reverse();
      const hA = chemistry.computeCanonicalGraphHash(nodesA, edgesA, 0);
      const hB = chemistry.computeCanonicalGraphHash(nodesB, edgesB, 0);
      assertEqual(hA, hB, 'Permutation invariance on 2x H2O');

      // Single H2O hash must differ
      const hSingle = chemistry.computeCanonicalGraphHash(nodesA.slice(0, 3), edgesA.slice(0, 2), 0);
      assert(hA !== hSingle, '2x H2O hash must differ from 1x H2O');
    },
  },
  {
    id: 'T1-F11-04',
    tier: 1,
    feature: 'F11',
    title: 'solveMoleculeGeometry3D separates multi-fragment components cleanly without collision',
    run: () => {
      const getCC = getExport<unknown>(chemistry, 'getConnectedComponents');
      assert(typeof getCC === 'function', 'getConnectedComponents required');

      const nodes = [
        { id: 'o1', atomicNumber: 8, symbol: 'O', position: [0, 0, 0] as [number, number, number] },
        { id: 'h1', atomicNumber: 1, symbol: 'H', position: [0, 0, 0] as [number, number, number] },
        { id: 'h2', atomicNumber: 1, symbol: 'H', position: [0, 0, 0] as [number, number, number] },
        { id: 'o2', atomicNumber: 8, symbol: 'O', position: [0, 0, 0] as [number, number, number] },
        { id: 'h3', atomicNumber: 1, symbol: 'H', position: [0, 0, 0] as [number, number, number] },
        { id: 'h4', atomicNumber: 1, symbol: 'H', position: [0, 0, 0] as [number, number, number] },
      ];
      const edges = [
        { id: 'e1', source: 'o1', target: 'h1', order: 1 as const },
        { id: 'e2', source: 'o1', target: 'h2', order: 1 as const },
        { id: 'e3', source: 'o2', target: 'h3', order: 1 as const },
        { id: 'e4', source: 'o2', target: 'h4', order: 1 as const },
      ];
      const solved = geometry3d.solveMoleculeGeometry3D(nodes, edges, 0, 110);
      for (const nd of solved) {
        assert(nd.position.every((v) => Number.isFinite(v)), 'finite 3D position');
      }
      // Verify no two atoms collide (min distance > 0.7) and the two O centers are separated (> 2.2)
      for (let i = 0; i < solved.length; i++) {
        for (let j = i + 1; j < solved.length; j++) {
          const d = Math.hypot(
            solved[i].position[0] - solved[j].position[0],
            solved[i].position[1] - solved[j].position[1],
            solved[i].position[2] - solved[j].position[2]
          );
          assert(d > 0.7, `Atoms ${solved[i].id} and ${solved[j].id} collided (d=${d.toFixed(3)})`);
        }
      }
      const dOO = Math.hypot(
        solved[0].position[0] - solved[3].position[0],
        solved[0].position[1] - solved[3].position[1],
        solved[0].position[2] - solved[3].position[2]
      );
      assert(dOO > 2.2, `Two H2O fragments should be cleanly separated (dOO=${dOO.toFixed(3)})`);
    },
  },
  {
    id: 'T1-F11-05',
    tier: 1,
    feature: 'F11',
    title: 'Catalog includes solution molecules (is_solution) & store workbench matches multi-fragment solutions',
    run: () => {
      const solutions = MOLECULES.filter((m) => (m as unknown as { is_solution?: boolean }).is_solution === true);
      assertGreaterOrEqual(solutions.length, 3, 'Catalog must include >= 3 multi-fragment solution entries');

      resetStoreClean();
      const target = solutions[0];
      const neededZ = Array.from(new Set(Object.keys(target.atom_composition).map(Number)));
      const unlocked = Array.from(new Set([1, 2, 10, ...neededZ]));
      useGameStore.setState({ unlockedAtoms: unlocked, difficultyMode: 'simplified' });

      craftMoleculeOnWorkbench(target);
      assertEqual(useGameStore.getState().lastMatchedMoleculeId, target.id, 'Solution matched in store');
      assert(Boolean(useGameStore.getState().discoveredMolecules[target.id]), 'Solution recorded as discovered');
    },
  },

  // =========================================================================
  // F12: Organic chemistry catalog audit & enrichment + validity
  // =========================================================================
  {
    id: 'T1-F12-01',
    tier: 1,
    feature: 'F12',
    title: 'Catalog expanded substantially (> 195 molecules) with unique ids, slugs, and canonical hashes',
    run: () => {
      assertGreaterOrEqual(MOLECULES.length, 195, `Expected enriched catalog >= 195, got ${MOLECULES.length}`);
      const ids = new Set<string>();
      const slugs = new Set<string>();
      const hashes = new Set<string>();
      for (const m of MOLECULES) {
        assert(!ids.has(m.id), `Duplicate id ${m.id}`);
        assert(!slugs.has(m.slug), `Duplicate slug ${m.slug}`);
        assert(!hashes.has(m.canonical_graph_hash), `Duplicate hash on ${m.id}`);
        ids.add(m.id);
        slugs.add(m.slug);
        hashes.add(m.canonical_graph_hash);
      }
    },
  },
  {
    id: 'T1-F12-02',
    tier: 1,
    feature: 'F12',
    title: 'Catalog covers key missing organic chemistry families (ketones, amides, nitro, diacids, cyclic ethers, haloalkanes, amino acids)',
    run: () => {
      const allText = (m: (typeof MOLECULES)[number]) =>
        `${m.slug} ${m.name_fr} ${m.name_en} ${m.academic_info_json.chemical_family} ${m.academic_info_json.iupac_name}`.toLowerCase();

      const hasFamily = (rx: RegExp) => MOLECULES.some((m) => rx.test(allText(m)));
      assert(hasFamily(/cétone|ketone|butanone|cyclohexanone/), 'ketones');
      assert(hasFamily(/amide|acétamide|acetamide|formamide/), 'aliphatic amides');
      assert(hasFamily(/nitro|nitrométhane|nitromethane/), 'nitro compounds');
      assert(hasFamily(/diacide|dicarboxylic|oxalic|oxalique|malon|succin/), 'dicarboxylic acids');
      assert(hasFamily(/éther cyclique|cyclic ether|tétrahydrofurane|tetrahydrofuran|oxirane|dioxane/), 'cyclic ethers');
      assert(hasFamily(/halogénoalcane|haloalkane|chlorométhane|chloromethane|bromoéthane|bromoethane|chloroforme|dichlorométhane/), 'haloalkanes');
      assert(hasFamily(/acide aminé|amino acid|alanine|sérine|serine|cystéine|cysteine/), 'amino acids');
    },
  },
  {
    id: 'T1-F12-03',
    tier: 1,
    feature: 'F12',
    title: 'Every molecule has valid metadata, positive molar mass, and consistent atom_composition',
    run: () => {
      for (const m of MOLECULES) {
        assert(m.name_fr.trim().length > 0 && m.name_en.trim().length > 0, `${m.id} names`);
        assert(m.fun_description_fr.trim().length > 0, `${m.id} description`);
        assert(m.academic_info_json.molar_mass > 0, `${m.id} molar_mass > 0`);
        const sum = Object.values(m.atom_composition).reduce((a, b) => a + b, 0);
        assertEqual(sum, m.atom_count, `${m.id} atom_composition sum`);
        assertEqual(m.graph_json.nodes.length, m.atom_count, `${m.id} graph nodes count`);
      }
    },
  },
  {
    id: 'T1-F12-04',
    tier: 1,
    feature: 'F12',
    title: 'Every catalog molecule parses, matches its canonical hash, and yields finite 3D coordinates',
    run: () => {
      for (const m of MOLECULES) {
        const parsed = chemistry.parseRawMoleculeGraph(m.graph_json, m.charge);
        const hash = chemistry.computeCanonicalGraphHash(parsed.nodes, parsed.edges, m.charge);
        assertEqual(hash, m.canonical_graph_hash, `${m.id} hash consistency`);
        const { nodes, edges } = buildPositionedGraph(m);
        const zeroed = nodes.map((n) => ({ ...n, position: [0, 0, 0] as [number, number, number] }));
        const solved = geometry3d.solveMoleculeGeometry3D(zeroed, edges, m.charge, 40);
        assertEqual(solved.length, nodes.length);
        for (const nd of solved) {
          assert(nd.position.every(Number.isFinite), `${m.id} finite 3D coord`);
        }
      }
    },
  },
  {
    id: 'T1-F12-05',
    tier: 1,
    feature: 'F12',
    title: 'Single-molecule entries are connected; is_solution entries are multi-component',
    run: () => {
      const getCC = getExport<
        (nodes: chemistry.SimpleNode[], edges: chemistry.SimpleEdge[]) => unknown[]
      >(chemistry, 'getConnectedComponents');
      assert(typeof getCC === 'function', 'getConnectedComponents must exist');

      for (const m of MOLECULES) {
        const parsed = chemistry.parseRawMoleculeGraph(m.graph_json, m.charge);
        const isSol = Boolean((m as unknown as { is_solution?: boolean }).is_solution);
        const comps = getCC(parsed.nodes, parsed.edges);
        if (isSol) {
          assertGreaterOrEqual(comps.length, 2, `Solution ${m.id} must have >= 2 components`);
        } else {
          assertEqual(comps.length, 1, `Non-solution ${m.id} must be connected`);
        }
      }
    },
  },

  // =========================================================================
  // F13: Mission progression & catalog alignment (H -> Og)
  // =========================================================================
  {
    id: 'T1-F13-01',
    tier: 1,
    feature: 'F13',
    title: 'MISSIONS covers all 117 unlockable elements (Z=2..118) uniquely',
    run: () => {
      assertEqual(MISSIONS.length, 117, 'MISSIONS length');
      assertEqual(MISSION_BY_REWARD_Z.size, 117, 'unique reward Z count');
      for (let z = 2; z <= 118; z++) {
        assert(MISSION_BY_REWARD_Z.has(z), `Missing mission for Z=${z}`);
      }
    },
  },
  {
    id: 'T1-F13-02',
    tier: 1,
    feature: 'F13',
    title: 'simulateFullProgression(MISSIONS, MOLECULES) unlocks all 118 atoms with 0 unclaimed missions',
    run: () => {
      const sim = progression.simulateFullProgression(MISSIONS, MOLECULES);
      assertDeepEqual(sim.unreachedAtoms, [], 'unreachedAtoms');
      assertDeepEqual(sim.unclaimedMissions, [], 'unclaimedMissions');
      assertEqual(sim.currentPeriod, 7, 'final period');
    },
  },
  {
    id: 'T1-F13-03',
    tier: 1,
    feature: 'F13',
    title: 'Highest total_molecules mission target requires >= 75% of full catalog',
    run: () => {
      const totalMissions = MISSIONS.filter((m) => m.mission_type === 'total_molecules');
      assertGreaterOrEqual(totalMissions.length, 5);
      const maxTarget = Math.max(...totalMissions.map((m) => m.params_json.targetCount ?? 0));
      const minExpected = Math.ceil(MOLECULES.length * 0.75);
      assertGreaterOrEqual(
        maxTarget,
        minExpected,
        `Max total_molecules target (${maxTarget}) must be >= 75% of catalog (${minExpected}/${MOLECULES.length})`
      );
    },
  },
  {
    id: 'T1-F13-04',
    tier: 1,
    feature: 'F13',
    title: 'Completing Period 7 total_molecules missions is impossible with <= 55% of catalog discovered',
    run: () => {
      const halfCount = Math.floor(MOLECULES.length * 0.55);
      const p7TotalMissions = MISSIONS.filter(
        (m) => m.required_period === 7 && m.mission_type === 'total_molecules'
      );
      assertGreaterOrEqual(p7TotalMissions.length, 1, 'Period 7 must include total_molecules mission(s)');
      const maxP7Target = Math.max(...p7TotalMissions.map((m) => m.params_json.targetCount ?? 0));
      assert(
        maxP7Target > halfCount,
        `Period 7 max total_molecules target (${maxP7Target}) must exceed 55% of catalog (${halfCount}/${MOLECULES.length})`
      );

      const fakeDisc = new Set(MOLECULES.slice(0, halfCount).map((m) => m.id));
      const allButLast = new Set(Array.from({ length: 117 }, (_, i) => i + 1));
      const snap = {
        unlockedAtoms: allButLast,
        discoveredMolecules: fakeDisc,
        currentPeriod: 7,
        dailyCompletionsCount: 10,
        quizCompletionsCount: 10,
      } as progression.PlayerProgressSnapshot;
      const incompleteTotalAt55 = p7TotalMissions.filter(
        (m) => !progression.evaluateMissionProgress(m, snap, MOLECULES).isComplete
      );
      assertGreaterOrEqual(
        incompleteTotalAt55.length,
        1,
        'At least one Period 7 total_molecules mission must remain incomplete with 55% of molecules'
      );
    },
  },
  {
    id: 'T1-F13-05',
    tier: 1,
    feature: 'F13',
    title: 'total_molecules targets increase strictly across Periods 2 through 7',
    run: () => {
      const maxByPeriod = new Map<number, number>();
      for (const m of MISSIONS) {
        if (m.mission_type !== 'total_molecules') continue;
        const t = m.params_json.targetCount ?? 0;
        maxByPeriod.set(m.required_period, Math.max(maxByPeriod.get(m.required_period) ?? 0, t));
      }
      const periods = Array.from(maxByPeriod.keys()).sort((a, b) => a - b);
      for (let i = 1; i < periods.length; i++) {
        const prev = maxByPeriod.get(periods[i - 1])!;
        const curr = maxByPeriod.get(periods[i])!;
        assert(curr > prev, `Period ${periods[i]} target (${curr}) > Period ${periods[i - 1]} (${prev})`);
      }
    },
  },

  // =========================================================================
  // F14: New mode « Quel est son nom ? » (Quiz 3D)
  // =========================================================================
  {
    id: 'T1-F14-01',
    tier: 1,
    feature: 'F14',
    title: 'Quiz 3D component exists and App/TopBar wire and render a Quiz 3D trigger button in FR & EN',
    run: async () => {
      const quizComp = await discoverQuizComponent();
      assert(quizComp !== null, 'Quiz 3D component must exist under src/components/{modals,views}/');
      const appSource = readTextFromSrc('App.tsx');
      assertIncludes(appSource, quizComp.exportName, `App.tsx must wire ${quizComp.exportName}`);

      for (const locale of ['fr', 'en'] as const) {
        const topHtml = renderWithStoreState(
          { unlockedAtoms: [1, 2, 6, 7, 8] },
          () => React.createElement(TopBar, { onOpenSettings: () => {}, onOpenDaily: () => {} }),
          locale
        );
        const topTrigger = extractButtons(topHtml).find((b) =>
          /quiz|quel est son nom|what.*name|guess/i.test(`${b.text} ${b.ariaLabel ?? ''} ${b.title ?? ''}`)
        );
        assert(topTrigger, `TopBar must include Quiz 3D trigger button in ${locale}`);

        const appHtml = renderWithStoreState(
          { activeView: 'lab', hasChosenDifficulty: true, unlockedAtoms: [1, 2, 6, 7, 8] },
          () => React.createElement(App),
          locale
        );
        const appTrigger = extractButtons(appHtml).find((b) =>
          /quiz|quel est son nom|what.*name|guess/i.test(`${b.text} ${b.ariaLabel ?? ''} ${b.title ?? ''}`)
        );
        assert(appTrigger, `Rendered App must expose Quiz 3D trigger button in ${locale}`);
      }
    },
  },
  {
    id: 'T1-F14-02',
    tier: 1,
    feature: 'F14',
    title: 'Quiz 3D engine helpers (getQuizMolecule, matchQuizAnswer) match FR, EN, IUPAC & formula',
    run: () => {
      const getQuizMol = getExport<(...args: unknown[]) => (typeof MOLECULES)[number] | null>(
        progression,
        'getQuizMolecule'
      );
      const matchQuiz = getExport<(input: string, mol: (typeof MOLECULES)[number]) => boolean>(
        progression,
        'matchQuizAnswer'
      );
      assert(typeof getQuizMol === 'function', 'progression.getQuizMolecule must be exported');
      assert(typeof matchQuiz === 'function', 'progression.matchQuizAnswer must be exported');

      const water = MOLECULE_BY_ID.get('h2o')!;
      assert(matchQuiz(water.name_fr, water), 'match FR name');
      assert(matchQuiz(water.name_en, water), 'match EN name');
      assert(matchQuiz(water.formula, water), 'match formula');
      if (water.academic_info_json.iupac_name) {
        assert(matchQuiz(water.academic_info_json.iupac_name, water), 'match IUPAC');
      }
      assert(!matchQuiz('Méthane', water), 'reject wrong molecule name');
    },
  },
  {
    id: 'T1-F14-03',
    tier: 1,
    feature: 'F14',
    title: 'Rendered Quiz 3D UI displays 3D preview + input and leaks ZERO molecule name/IUPAC/formula/3D aria-label',
    run: async () => {
      const quizComp = await discoverQuizComponent();
      assert(quizComp !== null, 'Quiz 3D component must exist');
      const getQuizMol = getExport<(...args: unknown[]) => (typeof MOLECULES)[number] | null>(
        progression,
        'getQuizMolecule'
      );
      assert(typeof getQuizMol === 'function', 'progression.getQuizMolecule must be exported');

      for (const locale of ['fr', 'en'] as const) {
        const html = renderWithStoreState(
          { unlockedAtoms: [1] },
          () => React.createElement(quizComp.Component, { open: true, onClose: () => {} }),
          locale
        );
        const inputs = extractInputs(html);
        assertGreaterOrEqual(inputs.length, 1, `Quiz input rendered in ${locale}`);
        assertQuizHtmlNoLeak(html, locale, 'Quiz 3D (unlocked=[1])');
      }
    },
  },
  {
    id: 'T1-F14-04',
    tier: 1,
    feature: 'F14',
    title: 'Store tracks quizCompletionsCount and awards QUIZ_3D_REWARD_NA on valid answer submission',
    run: () => {
      resetStoreClean();
      const quizNa = getExport<number>(progression, 'QUIZ_3D_REWARD_NA');
      assert(typeof quizNa === 'number' && quizNa >= 1, 'QUIZ_3D_REWARD_NA exported');
      const startCount = getStoreQuizCount();
      assertEqual(startCount, 0, 'initial quizCompletionsCount');

      useGameStore.setState({ unlockedAtoms: [1, 2, 6, 8] });
      const water = MOLECULE_BY_ID.get('h2o')!;
      const achBefore = useGameStore.getState().unlockedAchievements;
      const beforeNa = useGameStore.getState().naBalance;
      const ok = submitQuizViaStore(water.id, water.name_fr);
      assert(ok, 'submitQuizViaStore should accept correct answer');
      const achDelta = getAchievementNaDelta(achBefore, useGameStore.getState().unlockedAchievements);
      assertEqual(getStoreQuizCount(), 1, 'quizCompletionsCount incremented to 1');
      assertEqual(useGameStore.getState().naBalance - beforeNa, quizNa + achDelta, 'awarded QUIZ_3D_REWARD_NA');
    },
  },
  {
    id: 'T1-F14-05',
    tier: 1,
    feature: 'F14',
    title: 'exportSaveData / importSaveData / resetAllProgress persist and reset Quiz 3D progress',
    run: () => {
      resetStoreClean();
      useGameStore.setState({ unlockedAtoms: [1, 2, 6, 8] });
      const water = MOLECULE_BY_ID.get('h2o')!;
      assert(submitQuizViaStore(water.id, 'H2O'), 'complete quiz');
      assertEqual(getStoreQuizCount(), 1);

      const exported = useGameStore.getState().exportSaveData();
      useGameStore.getState().resetAllProgress();
      assertEqual(getStoreQuizCount(), 0, 'resetAllProgress clears quiz count');

      const res = useGameStore.getState().importSaveData(exported);
      assert(res.ok, 'importSaveData ok');
      assertEqual(getStoreQuizCount(), 1, 'importSaveData restores quiz count');
    },
  },

  // =========================================================================
  // F15: Quiz 3D missions (quiz_3d) + progression + FR/EN i18n
  // =========================================================================
  {
    id: 'T1-F15-01',
    tier: 1,
    feature: 'F15',
    title: 'MISSIONS includes dedicated quiz_3d missions',
    run: () => {
      const quizMissions = MISSIONS.filter((m) => (m.mission_type as string) === 'quiz_3d');
      assertGreaterOrEqual(quizMissions.length, 2, 'At least 2 quiz_3d missions expected');
    },
  },
  {
    id: 'T1-F15-02',
    tier: 1,
    feature: 'F15',
    title: 'evaluateMissionProgress accurately scores quiz_3d missions from quizCompletionsCount',
    run: () => {
      const quizMissions = MISSIONS.filter((m) => (m.mission_type as string) === 'quiz_3d');
      assertGreaterOrEqual(quizMissions.length, 1, 'quiz_3d mission must exist');
      const m = quizMissions[0];
      const target = m.params_json.targetCount ?? 1;

      const snapIncomplete = {
        unlockedAtoms: new Set([1, 2, 10]),
        discoveredMolecules: new Set<string>(),
        currentPeriod: 3,
        dailyCompletionsCount: 0,
        quizCompletionsCount: Math.max(0, target - 1),
      } as progression.PlayerProgressSnapshot;
      const r1 = progression.evaluateMissionProgress(m, snapIncomplete, MOLECULES);
      assertEqual(r1.isComplete, false, 'incomplete before target');

      const snapComplete = {
        ...snapIncomplete,
        quizCompletionsCount: target,
      } as progression.PlayerProgressSnapshot;
      const r2 = progression.evaluateMissionProgress(m, snapComplete, MOLECULES);
      assertEqual(r2.progress, target);
      assertEqual(r2.target, target);
      assertEqual(r2.isComplete, true, 'complete at target');
    },
  },
  {
    id: 'T1-F15-03',
    tier: 1,
    feature: 'F15',
    title: 'getMissionText translates quiz_3d missions cleanly in both FR and EN',
    run: () => {
      const quizMissions = MISSIONS.filter((m) => (m.mission_type as string) === 'quiz_3d');
      assertGreaterOrEqual(quizMissions.length, 1, 'quiz_3d mission must exist');
      for (const m of quizMissions) {
        const frTxt = getMissionText(m, 'fr');
        const enTxt = getMissionText(m, 'en');
        assert(frTxt.title.trim().length > 0 && frTxt.description.trim().length > 0, 'FR text');
        assert(enTxt.title.trim().length > 0 && enTxt.description.trim().length > 0, 'EN text');
        assert(enTxt.description !== m.description_fr, `EN description must translate quiz_3d, not fall back to FR`);
      }
    },
  },
  {
    id: 'T1-F15-04',
    tier: 1,
    feature: 'F15',
    title: 'simulateFullProgression completes all quiz_3d missions without softlock',
    run: () => {
      const quizMissions = MISSIONS.filter((m) => (m.mission_type as string) === 'quiz_3d');
      assertGreaterOrEqual(quizMissions.length, 1, 'quiz_3d mission must exist');
      const sim = progression.simulateFullProgression(MISSIONS, MOLECULES);
      for (const m of quizMissions) {
        assert(!sim.unclaimedMissions.includes(m.id), `quiz_3d mission ${m.id} must be claimed in full sim`);
        if (m.reward_atomic_number !== null) {
          assert(sim.unlockedAtoms.has(m.reward_atomic_number), `reward Z=${m.reward_atomic_number} unlocked`);
        }
      }
    },
  },
  {
    id: 'T1-F15-05',
    tier: 1,
    feature: 'F15',
    title: 'MissionsView renders quiz_3d missions and store claimMission unlocks reward element',
    run: () => {
      const quizMissions = MISSIONS.filter((m) => (m.mission_type as string) === 'quiz_3d');
      assertGreaterOrEqual(quizMissions.length, 1, 'quiz_3d mission must exist');
      const m = quizMissions[0];
      const unlockedForPeriod = Array.from({ length: 118 }, (_, i) => i + 1).filter((z) => {
        const a = ATOM_BY_Z.get(z);
        return a && a.period <= m.required_period && z !== m.reward_atomic_number;
      });

      resetStoreClean();
      const htmlEn = renderWithStoreState(
        { unlockedAtoms: unlockedForPeriod },
        () => React.createElement(MissionsView),
        'en'
      );
      assertIncludes(htmlEn, getMissionText(m, 'en').title, 'quiz_3d mission rendered in MissionsView');

      resetStoreClean();
      const target = m.params_json.targetCount ?? 1;
      const quizAtoms = Array.from(new Set([...unlockedForPeriod, 1, 2, 6, 7, 8]));
      useGameStore.setState({ unlockedAtoms: quizAtoms });
      const candidates = MOLECULES.filter(
        (mol) => !mol.is_ion && mol.min_period_required <= Math.max(2, m.required_period)
      ).slice(0, target);
      assertGreaterOrEqual(candidates.length, target, 'enough candidate molecules for quiz_3d target');
      for (const cand of candidates) {
        assert(submitQuizViaStore(cand.id, cand.name_fr), `submitQuizViaStore(${cand.id}) should succeed`);
      }
      useGameStore.setState({ unlockedAtoms: unlockedForPeriod });
      assertGreaterOrEqual(getStoreQuizCount() ?? 0, target, 'quiz count reached target');
      const ok = useGameStore.getState().claimMission(m.id);
      assert(ok, `claimMission(${m.id}) should succeed after ${target} quiz completions`);
      if (m.reward_atomic_number !== null) {
        assert(useGameStore.getState().unlockedAtoms.includes(m.reward_atomic_number), 'reward atom unlocked');
      }
    },
  },
];
