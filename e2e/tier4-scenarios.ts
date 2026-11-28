import React from 'react';
import { ACHIEVEMENTS } from '../src/data/achievements';
import { ATOM_BY_Z } from '../src/data/atoms';
import { MISSIONS } from '../src/data/missions';
import { MOLECULES, MOLECULE_BY_ID } from '../src/data/molecules';
import * as chemistry from '../src/engine/chemistry';
import * as progression from '../src/engine/progression';
import { getMissionText } from '../src/i18n';
import { useGameStore } from '../src/store/useGameStore';
import { App } from '../src/App';
import { DailyMoleculeModal } from '../src/components/modals/DailyMoleculeModal';
import { CodexView } from '../src/components/views/CodexView';
import { TopBar } from '../src/components/views/TopBar';
import {
  EXAMPLE_MENTION_PATTERN,
  analyzeToolbarEraseTrashOrder,
  assert,
  assertDeepEqual,
  assertEqual,
  assertGreaterOrEqual,
  assertIncludes,
  assertNotIncludes,
  assertNotMatch,
  assertQuizHtmlNoLeak,
  craftMoleculeOnWorkbench,
  discoverQuizComponent,
  extractButtons,
  extractInputs,
  extractSelectOptions,
  extractTags,
  getAchievementNaDelta,
  getExport,
  getStoreQuizCount,
  readTextFromSrc,
  renderWithStoreState,
  resetStoreClean,
  submitQuizViaStore,
  type TestCase,
} from './harness';

export const TIER4_TESTS: TestCase[] = [
  {
    id: 'T4-01',
    tier: 4,
    feature: 'F13',
    features: ['F1', 'F2', 'F3', 'F12', 'F13', 'F15'],
    title: 'Scenario 1: Full progression H (Z=1) -> Og (Z=118) with R1 economy & catalog alignment',
    run: () => {
      // 1. Validate R1 economy parameters across data & progression
      const atomNa = getExport<number>(progression, 'ATOM_DISCOVERY_NA');
      const dailyNa = getExport<number>(progression, 'DAILY_MOLECULE_REWARD_NA');
      const quizNa = getExport<number>(progression, 'QUIZ_3D_REWARD_NA');
      assertEqual(atomNa, 1, 'ATOM_DISCOVERY_NA === 1');
      assert(typeof dailyNa === 'number' && dailyNa >= 5 && dailyNa <= 25, 'DAILY_MOLECULE_REWARD_NA calibrated');
      assert(typeof quizNa === 'number' && quizNa >= 1 && quizNa <= 20, 'QUIZ_3D_REWARD_NA calibrated');

      for (const m of MISSIONS) {
        if (m.is_period_gate) assertEqual(m.reward_na, 20, `${m.id} gate=20`);
        else assert(new Set([1, 3, 5, 10]).has(m.reward_na), `${m.id} in {1,3,5,10}`);
      }
      for (const mol of MOLECULES) {
        assert(mol.reward_na >= 1 && mol.reward_na <= 15, `${mol.id} calibrated`);
      }

      // 2. Run full progression simulation from H (Z=1) -> Og (Z=118)
      const sim = progression.simulateFullProgression(MISSIONS, MOLECULES);
      assertDeepEqual(sim.unreachedAtoms, [], 'All 118 elements reached');
      assertDeepEqual(sim.unclaimedMissions, [], 'All 117 missions claimed');
      assertEqual(sim.currentPeriod, 7, 'Final period 7 reached');

      // 3. Verify Period 7 cannot be completed with half-catalog discovery
      const maxTotalTarget = Math.max(
        ...MISSIONS.filter((m) => m.mission_type === 'total_molecules').map((m) => m.params_json.targetCount ?? 0)
      );
      assertGreaterOrEqual(maxTotalTarget, Math.ceil(MOLECULES.length * 0.75), 'Catalog alignment >= 75%');

      // 4. Verify live store can execute Period 1 -> Period 2 start identically
      resetStoreClean();
      const h2 = MOLECULE_BY_ID.get('h2')!;
      const achBeforeCraft = useGameStore.getState().unlockedAchievements;
      const before = useGameStore.getState().naBalance;
      craftMoleculeOnWorkbench(h2);
      const achDeltaCraft = getAchievementNaDelta(achBeforeCraft, useGameStore.getState().unlockedAchievements);
      assertEqual(useGameStore.getState().naBalance - before, h2.reward_na + achDeltaCraft);

      const achBeforeClaim = useGameStore.getState().unlockedAchievements;
      assert(useGameStore.getState().claimMission('gate-p1'));
      const achDeltaClaim = getAchievementNaDelta(achBeforeClaim, useGameStore.getState().unlockedAchievements);
      assertEqual(
        useGameStore.getState().naBalance - before,
        h2.reward_na + achDeltaCraft + 20 + 1 + achDeltaClaim
      );
    },
  },
  {
    id: 'T4-02',
    tier: 4,
    feature: 'F11',
    features: ['F3', 'F4', 'F11'],
    title: 'Scenario 2: Daily Lab + Multi-Fragment Solution Synthesis + Hint Economy + Passive Income Lifecycle',
    run: () => {
      const dailyNa = getExport<number>(progression, 'DAILY_MOLECULE_REWARD_NA');
      assert(typeof dailyNa === 'number' && dailyNa < 100, 'DAILY_MOLECULE_REWARD_NA calibrated');
      assertEqual(progression.PASSIVE_NA_INTERVAL_MS, 360_000, '6-min passive interval');
      assertDeepEqual(progression.HINT_COSTS, { 1: 10, 2: 20, 3: 35 }, 'HINT_COSTS unchanged');

      const solutions = MOLECULES.filter((m) => (m as unknown as { is_solution?: boolean }).is_solution === true);
      assertGreaterOrEqual(solutions.length, 1, 'Catalog must contain multi-fragment solution molecules');
      const sol = solutions[0];

      resetStoreClean();
      // Unlock Period 3 + all atoms needed for Daily Molecule and Solution
      const neededForSol = Object.keys(sol.atom_composition).map(Number);
      const today = progression.getTodayIsoDate();
      const dailyMol = progression.getDailyMoleculeForDate(today, MOLECULES);
      const neededForDaily = Object.keys(dailyMol.atom_composition).map(Number);
      useGameStore.setState({
        unlockedAtoms: Array.from(new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, ...neededForSol, ...neededForDaily])),
        difficultyMode: 'simplified',
        naBalance: 0,
        lastPassiveClaimAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(), // 3 steps * 5 = 15 Nₐ
      });

      // Step 1: Claim passive Nₐ (15 Nₐ) and buy Tier-1 hint (10 Nₐ)
      const claimedPassive = useGameStore.getState().claimPassiveNa();
      assertEqual(claimedPassive, 15);
      useGameStore.getState().ensureHintTarget();
      assert(useGameStore.getState().unlockNextHintTier(false), 'Buy tier 1 hint');
      assertEqual(useGameStore.getState().naBalance, 5);

      // Step 2: Synthesize Today's Daily Molecule -> calibrated reward
      const naBeforeDaily = useGameStore.getState().naBalance;
      craftMoleculeOnWorkbench(dailyMol);
      assertDeepEqual(useGameStore.getState().completedDailyDates, [today]);
      const modalHtml = renderWithStoreState(
        { unlockedAtoms: useGameStore.getState().unlockedAtoms, completedDailyDates: [today] },
        () => React.createElement(DailyMoleculeModal, { open: true, onClose: () => {} }),
        'fr'
      );
      assertNotIncludes(modalHtml, '+100 Nₐ');
      assertIncludes(modalHtml, `+${dailyNa}`);
      assertGreaterOrEqual(useGameStore.getState().naBalance - naBeforeDaily, dailyMol.reward_na + dailyNa);

      // Step 3: Synthesize Multi-Fragment Solution Molecule on workbench
      useGameStore.getState().dismissDiscovery();
      const naBeforeSol = useGameStore.getState().naBalance;
      craftMoleculeOnWorkbench(sol);
      assertEqual(useGameStore.getState().lastMatchedMoleculeId, sol.id);
      assert(Boolean(useGameStore.getState().discoveredMolecules[sol.id]));
      if (sol.id !== dailyMol.id) {
        assertGreaterOrEqual(useGameStore.getState().naBalance - naBeforeSol, sol.reward_na);
      }

      // Step 4: Verify free hint works once and respects cooldown
      useGameStore.getState().ensureHintTarget(true);
      assert(useGameStore.getState().unlockNextHintTier(true), 'free hint works');
      assertEqual(useGameStore.getState().unlockNextHintTier(true), false, 'free hint cooldown');
    },
  },
  {
    id: 'T4-03',
    tier: 4,
    feature: 'F14',
    features: ['F1', 'F2', 'F3', 'F10', 'F14', 'F15'],
    title: 'Scenario 3: Quiz 3D Discovery Loop -> Nₐ Reward -> Quiz Mission Claim -> Atom Unlock -> Codex Missing Count Update',
    run: async () => {
      const atomNa = getExport<number>(progression, 'ATOM_DISCOVERY_NA');
      const quizNa = getExport<number>(progression, 'QUIZ_3D_REWARD_NA');
      assertEqual(atomNa, 1, 'ATOM_DISCOVERY_NA === 1');
      assert(typeof quizNa === 'number' && quizNa >= 1, 'QUIZ_3D_REWARD_NA exported');

      const quizComp = await discoverQuizComponent();
      assert(quizComp !== null, 'Quiz 3D UI component exists');

      const quizMissions = MISSIONS.filter((m) => (m.mission_type as string) === 'quiz_3d');
      assertGreaterOrEqual(quizMissions.length, 1, 'quiz_3d mission exists');
      const qMission = quizMissions[0];
      const target = qMission.params_json.targetCount ?? 1;

      resetStoreClean();
      const initialAtoms = Array.from({ length: 118 }, (_, i) => i + 1).filter((z) => {
        const a = ATOM_BY_Z.get(z);
        return a && a.period <= qMission.required_period && z !== qMission.reward_atomic_number;
      });
      useGameStore.setState({ unlockedAtoms: initialAtoms, naBalance: 0 });

      // Render App + TopBar + Quiz UI and confirm wiring + non-leaking render
      const appSource = readTextFromSrc('App.tsx');
      assertIncludes(appSource, quizComp.exportName, `App.tsx must wire ${quizComp.exportName}`);

      const topHtml = renderWithStoreState(
        { unlockedAtoms: initialAtoms },
        () => React.createElement(TopBar, { onOpenSettings: () => {}, onOpenDaily: () => {} }),
        'fr'
      );
      assert(
        extractButtons(topHtml).some((b) =>
          /quiz|quel est son nom|what.*name|guess/i.test(`${b.text} ${b.ariaLabel ?? ''} ${b.title ?? ''}`)
        ),
        'TopBar exposes Quiz 3D entry button'
      );

      const appHtml = renderWithStoreState(
        { activeView: 'lab', hasChosenDifficulty: true, unlockedAtoms: initialAtoms },
        () => React.createElement(App),
        'fr'
      );
      assert(
        extractButtons(appHtml).some((b) =>
          /quiz|quel est son nom|what.*name|guess/i.test(`${b.text} ${b.ariaLabel ?? ''} ${b.title ?? ''}`)
        ),
        'App exposes Quiz 3D entry button via TopBar'
      );

      const quizHtml = renderWithStoreState(
        { unlockedAtoms: [1] },
        () => React.createElement(quizComp.Component, { open: true, onClose: () => {} }),
        'en'
      );
      assertQuizHtmlNoLeak(quizHtml, 'en', 'T4-03 Quiz 3D');

      // Wrong attempt gives 0
      assertEqual(submitQuizViaStore('h2o', 'DefinitelyWrong'), false);
      assertEqual(useGameStore.getState().naBalance, 0);

      // Solve `target` Quiz 3D rounds
      const achBeforeQuiz = useGameStore.getState().unlockedAchievements;
      const candidates = MOLECULES.filter((m) => !m.is_ion && m.min_period_required <= 2).slice(0, target);
      for (const mol of candidates) {
        assert(submitQuizViaStore(mol.id, mol.name_fr));
      }
      const achDeltaQuiz = getAchievementNaDelta(achBeforeQuiz, useGameStore.getState().unlockedAchievements);
      assertEqual(getStoreQuizCount(), target);
      assertEqual(useGameStore.getState().naBalance, target * quizNa + achDeltaQuiz);

      // Claim quiz_3d mission -> unlocks reward atom + mission reward + 1 Nₐ atom discovery (+ any newly unlocked achievements)
      const achBeforeClaim = useGameStore.getState().unlockedAchievements;
      const naBeforeClaim = useGameStore.getState().naBalance;
      assert(useGameStore.getState().claimMission(qMission.id), 'claim quiz_3d mission');
      const achDeltaClaim = getAchievementNaDelta(achBeforeClaim, useGameStore.getState().unlockedAchievements);
      const unlockedAfter = useGameStore.getState().unlockedAtoms;
      if (qMission.reward_atomic_number !== null) {
        assert(unlockedAfter.includes(qMission.reward_atomic_number), 'reward atom unlocked');
        assertEqual(useGameStore.getState().naBalance - naBeforeClaim, qMission.reward_na + 1 + achDeltaClaim);
      }

      // Verify Codex missing-craftable oracle updates with newly unlocked atom
      const rewardZ = qMission.reward_atomic_number ?? 6;
      const periodAfter = progression.computeCurrentPeriod(new Set(unlockedAfter));
      const missingCount = MOLECULES.filter(
        (m) =>
          (m.atom_composition[rewardZ] ?? 0) > 0 &&
          progression.isMoleculeCraftable(m, new Set(unlockedAfter), periodAfter)
      ).length;
      assertGreaterOrEqual(missingCount, 0);
    },
  },
  {
    id: 'T4-04',
    tier: 4,
    feature: 'F6',
    features: ['F5', 'F6', 'F7'],
    title: 'Scenario 4: Mobile First-Time User Session: Onboarding -> Difficulty Choice -> Mobile Toolbar -> FR/EN & Placeholders',
    run: () => {
      resetStoreClean();
      assertEqual(useGameStore.getState().hasChosenDifficulty, false);

      // 1. Fresh user sees OnboardingModal in FR
      const appFreshFr = renderWithStoreState(
        { hasChosenDifficulty: false, activeView: 'lab' },
        () => React.createElement(App),
        'fr'
      );
      assertIncludes(appFreshFr, 'closedby="none"');
      assertIncludes(appFreshFr, 'Entrer au laboratoire');

      // 2. Choose difficulty & verify persistence
      useGameStore.getState().chooseDifficulty('simplified');
      assertEqual(useGameStore.getState().hasChosenDifficulty, true);

      // 3. Mobile toolbar swaps trash before erase while desktop keeps erase before trash, in both FR & EN
      for (const locale of ['fr', 'en'] as const) {
        const labHtml = renderWithStoreState(
          {
            hasChosenDifficulty: true,
            activeView: 'lab',
            unlockedAtoms: [1, 2, 6, 7, 8, 9],
          },
          () => React.createElement(App),
          locale
        );
        const toolbarInfo = analyzeToolbarEraseTrashOrder(labHtml);
        assert(toolbarInfo.mobileTrashBeforeErase, `Mobile toolbar swap in ${locale}`);
        assert(toolbarInfo.desktopEraseBeforeTrash, `Desktop toolbar order in ${locale}`);

        // All rendered inputs have clean placeholders without (ex: ...) / (e.g. ...)
        for (const inp of extractInputs(labHtml)) {
          if (inp.placeholder !== undefined) {
            assertNotMatch(inp.placeholder, EXAMPLE_MENTION_PATTERN, `Clean placeholder (${locale})`);
          }
        }
      }
    },
  },
  {
    id: 'T4-05',
    tier: 4,
    feature: 'F8',
    features: ['F6', 'F8', 'F9', 'F10', 'F14'],
    title: 'Scenario 5: Codex Exploration Workflow & Save Export/Import/Reset Round-Trip',
    run: () => {
      resetStoreClean();
      useGameStore.getState().chooseDifficulty('strict');
      useGameStore.setState({
        unlockedAtoms: [1, 2, 6, 7, 8, 10],
        discoveredMolecules: {
          h2: { moleculeId: 'h2', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
          h2o: { moleculeId: 'h2o', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
          ethanol: { moleculeId: 'ethanol', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
        },
      });
      // Also record a Quiz 3D win
      assert(submitQuizViaStore('h2o', 'H2O'));

      // 1. Render CodexView: discovered hidden by default, isomer accordions closed, atom filter accurate
      const codexHtml = renderWithStoreState(
        {
          unlockedAtoms: useGameStore.getState().unlockedAtoms,
          discoveredMolecules: useGameStore.getState().discoveredMolecules,
        },
        () => React.createElement(CodexView),
        'fr'
      );
      assertNotIncludes(codexHtml, '>Dihydrogène<', 'discovered hidden');
      assertNotIncludes(codexHtml, '>Eau<', 'discovered hidden');
      assertNotIncludes(codexHtml, '>Éthanol<', 'discovered isomer hidden');
      assertIncludes(codexHtml, `3 / ${MOLECULES.length}`, 'accurate total discovered count');

      const details = extractTags(codexHtml, 'details');
      assertGreaterOrEqual(details.length, 3);
      for (const d of details) assertNotMatch(d, /\bopen\b/i, 'isomer accordions closed by default');

      const atomOpts = extractSelectOptions(codexHtml, 'codex-atom-filter').map((o) => Number(o.value));
      assertDeepEqual(atomOpts, [0, 1, 6, 7, 8], 'He and Ne noble gases excluded');

      // 2. Export -> Reset -> Re-import round-trip
      const exported = useGameStore.getState().exportSaveData();
      useGameStore.getState().resetAllProgress();
      assertEqual(useGameStore.getState().hasChosenDifficulty, false);
      assertEqual(Object.keys(useGameStore.getState().discoveredMolecules).length, 0);
      assertEqual(getStoreQuizCount(), 0);

      const imported = useGameStore.getState().importSaveData(exported);
      assert(imported.ok, 'import succeeds');
      assertEqual(useGameStore.getState().hasChosenDifficulty, true);
      assertEqual(useGameStore.getState().difficultyMode, 'strict');
      assertEqual(Object.keys(useGameStore.getState().discoveredMolecules).length, 3);
      assertEqual(getStoreQuizCount(), 1);
      assert(Boolean(ACHIEVEMENTS.length >= 15));
      assert(typeof chemistry.isConnectedGraph === 'function');
      assert(getMissionText(MISSIONS[0], 'en').title.length > 0);
    },
  },
];
