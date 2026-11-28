import React from 'react';
import { ATOM_BY_Z } from '../src/data/atoms';
import { MISSIONS } from '../src/data/missions';
import { MOLECULES, MOLECULE_BY_ID } from '../src/data/molecules';
import * as chemistry from '../src/engine/chemistry';
import * as geometry3d from '../src/engine/geometry3d';
import * as progression from '../src/engine/progression';
import { getMissionText } from '../src/i18n';
import { useGameStore } from '../src/store/useGameStore';
import { App } from '../src/App';
import { DailyMoleculeModal } from '../src/components/modals/DailyMoleculeModal';
import { LabToolbar } from '../src/components/lab3d/LabToolbar';
import { CodexView } from '../src/components/views/CodexView';
import { MissionsView } from '../src/components/views/MissionsView';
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
  craftMoleculeOnWorkbench,
  discoverQuizComponent,
  extractInputs,
  extractSelectOptions,
  extractTags,
  getAchievementNaDelta,
  getExport,
  getStoreQuizCount,
  getStoreQuizStateSlice,
  renderWithStoreState,
  resetStoreClean,
  submitQuizViaStore,
  type TestCase,
} from './harness';

export const TIER3_TESTS: TestCase[] = [
  {
    id: 'T3-01',
    tier: 3,
    feature: 'F1',
    features: ['F1', 'F2'],
    title: 'F1+F2: Sequential mission & gate claims sum exact mission.reward_na + ATOM_DISCOVERY_NA',
    run: () => {
      resetStoreClean();
      const atomNa = getExport<number>(progression, 'ATOM_DISCOVERY_NA');
      assert(typeof atomNa === 'number' && atomNa === 1, 'ATOM_DISCOVERY_NA must equal 1');

      const achBeforeH2 = useGameStore.getState().unlockedAchievements;
      const startNa = useGameStore.getState().naBalance;
      const h2 = MOLECULE_BY_ID.get('h2')!;
      craftMoleculeOnWorkbench(h2);
      const achDeltaH2 = getAchievementNaDelta(achBeforeH2, useGameStore.getState().unlockedAchievements);
      const afterH2 = useGameStore.getState().naBalance;
      assertEqual(afterH2 - startNa, h2.reward_na + achDeltaH2);

      const achBeforeMissions = useGameStore.getState().unlockedAchievements;
      assert(useGameStore.getState().claimMission('gate-p1'));
      const gateP1 = MISSIONS.find((m) => m.id === 'gate-p1')!;
      assertEqual(gateP1.reward_na, 20);
      assert(useGameStore.getState().claimMission('unlock-z8'));
      const mO = MISSIONS.find((m) => m.id === 'unlock-z8')!;
      assert(new Set([1, 3, 5, 10]).has(mO.reward_na));
      const achDeltaMissions = getAchievementNaDelta(
        achBeforeMissions,
        useGameStore.getState().unlockedAchievements
      );

      assertEqual(
        useGameStore.getState().naBalance - afterH2,
        gateP1.reward_na + atomNa + mO.reward_na + atomNa + achDeltaMissions,
        'Cumulative mission + atom discovery Nₐ (+ achievement delta)'
      );
    },
  },
  {
    id: 'T3-02',
    tier: 3,
    feature: 'F15',
    features: ['F1', 'F15'],
    title: 'F1+F15: Claiming a quiz_3d mission grants mission.reward_na + 1 Nₐ atom discovery and unlocks atom',
    run: () => {
      const atomNa = getExport<number>(progression, 'ATOM_DISCOVERY_NA');
      assert(typeof atomNa === 'number' && atomNa === 1, 'ATOM_DISCOVERY_NA must equal 1');
      const quizMissions = MISSIONS.filter((m) => (m.mission_type as string) === 'quiz_3d');
      assertGreaterOrEqual(quizMissions.length, 1, 'quiz_3d mission required');
      const m = quizMissions[0];
      const target = m.params_json.targetCount ?? 1;

      resetStoreClean();
      const unlocked = Array.from({ length: 118 }, (_, i) => i + 1).filter((z) => {
        const a = ATOM_BY_Z.get(z);
        return a && a.period <= m.required_period && z !== m.reward_atomic_number;
      });
      useGameStore.setState({ unlockedAtoms: Array.from(new Set([...unlocked, 1, 2, 6, 7, 8])) });
      const candidates = MOLECULES.filter(
        (mol) => !mol.is_ion && mol.min_period_required <= Math.max(2, m.required_period)
      ).slice(0, target);
      assertGreaterOrEqual(candidates.length, target, 'enough candidate molecules for quiz_3d target');
      for (const cand of candidates) {
        assert(submitQuizViaStore(cand.id, cand.name_fr), `submitQuizViaStore(${cand.id}) should succeed`);
      }
      useGameStore.setState({ unlockedAtoms: unlocked });

      const achBefore = useGameStore.getState().unlockedAchievements;
      const before = useGameStore.getState().naBalance;
      assert(useGameStore.getState().claimMission(m.id));
      const achDelta = getAchievementNaDelta(achBefore, useGameStore.getState().unlockedAchievements);
      const newAtomBonus = m.reward_atomic_number !== null ? 1 : 0;
      assertEqual(useGameStore.getState().naBalance - before, m.reward_na + newAtomBonus + achDelta);
    },
  },
  {
    id: 'T3-03',
    tier: 3,
    feature: 'F4',
    features: ['F3', 'F4'],
    title: 'F3+F4: Quiz 3D reward + doubled 6-min passive Nₐ claim cleanly fund Tier-1 Hint (10 Nₐ)',
    run: () => {
      const quizNa = getExport<number>(progression, 'QUIZ_3D_REWARD_NA');
      assert(typeof quizNa === 'number', 'QUIZ_3D_REWARD_NA must be exported');
      assertEqual(progression.PASSIVE_NA_INTERVAL_MS, 360_000, '6-min passive interval');

      resetStoreClean();
      useGameStore.setState({
        naBalance: 0,
        unlockedAtoms: [1, 2, 6, 8],
        lastPassiveClaimAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(), // 10 Nₐ under 6-min interval
      });
      const passive = useGameStore.getState().claimPassiveNa();
      assertEqual(passive, 10, '12 min -> 10 Nₐ');
      const achBefore = useGameStore.getState().unlockedAchievements;
      assert(submitQuizViaStore('h2o', 'Water'), 'quiz win');
      const achDelta = getAchievementNaDelta(achBefore, useGameStore.getState().unlockedAchievements);
      assertEqual(useGameStore.getState().naBalance, 10 + quizNa + achDelta);

      useGameStore.getState().ensureHintTarget();
      assert(useGameStore.getState().unlockNextHintTier(false), 'Tier 1 hint unlocked');
      assertEqual(useGameStore.getState().naBalance, quizNa + achDelta);
    },
  },
  {
    id: 'T3-04',
    tier: 3,
    feature: 'F11',
    features: ['F3', 'F11', 'F13'],
    title: 'F3+F11+F13: Discovering a multi-fragment solution molecule awards calibrated Nₐ and increments total_molecules',
    run: () => {
      const solutions = MOLECULES.filter((m) => (m as unknown as { is_solution?: boolean }).is_solution === true);
      assertGreaterOrEqual(solutions.length, 1, 'catalog solution molecule required');
      const sol = solutions[0];
      assertLessOrEqual(sol.reward_na, 15, 'calibrated solution reward_na');

      resetStoreClean();
      const needed = Object.keys(sol.atom_composition).map(Number);
      useGameStore.setState({
        unlockedAtoms: Array.from(new Set([1, 2, 10, ...needed])),
        difficultyMode: 'simplified',
      });
      const beforeNa = useGameStore.getState().naBalance;
      craftMoleculeOnWorkbench(sol);
      assert(Boolean(useGameStore.getState().discoveredMolecules[sol.id]), 'solution discovered');
      assertGreaterOrEqual(useGameStore.getState().naBalance - beforeNa, sol.reward_na);

      const prog = progression.evaluateMissionProgress(
        MISSIONS.find((m) => m.mission_type === 'total_molecules')!,
        {
          unlockedAtoms: new Set(useGameStore.getState().unlockedAtoms),
          discoveredMolecules: new Set(Object.keys(useGameStore.getState().discoveredMolecules)),
          currentPeriod: 3,
          dailyCompletionsCount: 0,
          quizCompletionsCount: 0,
        } as progression.PlayerProgressSnapshot,
        MOLECULES
      );
      assertGreaterOrEqual(prog.progress, 1);
    },
  },
  {
    id: 'T3-05',
    tier: 3,
    feature: 'F11',
    features: ['F11', 'F12'],
    title: 'F11+F12: Every catalog solution molecule parses, lays out without collision, and matches in store',
    run: () => {
      const solutions = MOLECULES.filter((m) => (m as unknown as { is_solution?: boolean }).is_solution === true);
      assertGreaterOrEqual(solutions.length, 3, 'at least 3 solution molecules');
      const allZ = Array.from({ length: 118 }, (_, i) => i + 1);
      for (const sol of solutions) {
        const parsed = chemistry.parseRawMoleculeGraph(sol.graph_json, sol.charge);
        const solved = geometry3d.solveMoleculeGeometry3D(
          parsed.nodes.map((n) => ({ ...n, position: [0, 0, 0] as [number, number, number] })),
          parsed.edges,
          sol.charge,
          60
        );
        for (const nd of solved) assert(nd.position.every(Number.isFinite));

        resetStoreClean();
        useGameStore.setState({ unlockedAtoms: allZ, difficultyMode: 'simplified' });
        craftMoleculeOnWorkbench(sol);
        assertEqual(useGameStore.getState().lastMatchedMoleculeId, sol.id, `store match for ${sol.id}`);
      }
    },
  },
  {
    id: 'T3-06',
    tier: 3,
    feature: 'F8',
    features: ['F8', 'F9'],
    title: 'F8+F9: Discovering partial isomer hides discovered card by default AND keeps <details> accordion closed',
    run: () => {
      const disc = {
        ethanol: { moleculeId: 'ethanol', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
      };
      const html = renderWithStoreState(
        { unlockedAtoms: [1, 2, 6, 8], discoveredMolecules: disc },
        () => React.createElement(CodexView),
        'fr'
      );
      assertNotIncludes(html, '>Éthanol<', 'discovered ethanol hidden by default');
      const details = extractTags(html, 'details');
      assertGreaterOrEqual(details.length, 3);
      for (const d of details) {
        assertNotMatch(d, /\bopen\b/i, 'isomer details closed by default');
      }
    },
  },
  {
    id: 'T3-07',
    tier: 3,
    feature: 'F10',
    features: ['F8', 'F10'],
    title: 'F8+F10: CodexView hides discovered molecules while maintaining atom filter options & accurate counts',
    run: () => {
      const disc = {
        h2: { moleculeId: 'h2', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
        h2o: { moleculeId: 'h2o', discoveredAt: '2026-01-01T00:00:00Z', discoveredVia: 'sandbox' },
      };
      const unlocked = [1, 2, 6, 8];
      const html = renderWithStoreState(
        { unlockedAtoms: unlocked, discoveredMolecules: disc },
        () => React.createElement(CodexView),
        'fr'
      );
      assertNotIncludes(html, '>Eau<', 'discovered h2o hidden');
      const opts = extractSelectOptions(html, 'codex-atom-filter').map((o) => Number(o.value));
      assertDeepEqual(opts, [0, 1, 6, 8], 'non-noble unlocked atoms listed');
      assertIncludes(html, `2 / ${MOLECULES.length}`);
    },
  },
  {
    id: 'T3-08',
    tier: 3,
    feature: 'F5',
    features: ['F5', 'F6'],
    title: 'F5+F6: Choosing either strict or simplified onboarding mode leaves LabToolbar mobile/desktop swap intact',
    run: () => {
      for (const mode of ['simplified', 'strict'] as const) {
        resetStoreClean();
        useGameStore.getState().chooseDifficulty(mode);
        assertEqual(useGameStore.getState().hasChosenDifficulty, true);
        const html = renderWithStoreState(
          { hasChosenDifficulty: true, difficultyMode: mode },
          () => React.createElement(LabToolbar, { onOpenHints: () => {} }),
          'fr'
        );
        const info = analyzeToolbarEraseTrashOrder(html);
        assert(info.mobileTrashBeforeErase, `mobile swap in ${mode}`);
        assert(info.desktopEraseBeforeTrash, `desktop order in ${mode}`);
      }
    },
  },
  {
    id: 'T3-09',
    tier: 3,
    feature: 'F5',
    features: ['F5', 'F7'],
    title: 'F5+F7: App lab view in FR & EN combines mobile toolbar swap with clean search placeholders',
    run: () => {
      for (const locale of ['fr', 'en'] as const) {
        const html = renderWithStoreState(
          { activeView: 'lab', unlockedAtoms: [1, 2, 6, 7, 8, 9], hasChosenDifficulty: true },
          () => React.createElement(App),
          locale
        );
        const info = analyzeToolbarEraseTrashOrder(html);
        assert(info.mobileTrashBeforeErase, `App mobile swap (${locale})`);
        assert(info.desktopEraseBeforeTrash, `App desktop order (${locale})`);
        for (const inp of extractInputs(html)) {
          if (inp.placeholder !== undefined) {
            assertNotMatch(inp.placeholder, EXAMPLE_MENTION_PATTERN, `App lab placeholder (${locale})`);
          }
        }
      }
    },
  },
  {
    id: 'T3-10',
    tier: 3,
    feature: 'F7',
    features: ['F7', 'F14'],
    title: 'F7+F14: Quiz 3D UI and CodexView both render clean non-example placeholders in FR & EN',
    run: async () => {
      const quizComp = await discoverQuizComponent();
      assert(quizComp !== null, 'Quiz 3D component required');
      for (const locale of ['fr', 'en'] as const) {
        const quizHtml = renderWithStoreState(
          { unlockedAtoms: [1, 2, 6, 8] },
          () => React.createElement(quizComp.Component, { open: true, onClose: () => {} }),
          locale
        );
        const codexHtml = renderWithStoreState({}, () => React.createElement(CodexView), locale);
        for (const inp of [...extractInputs(quizHtml), ...extractInputs(codexHtml)]) {
          if (inp.placeholder !== undefined) {
            assertNotMatch(inp.placeholder, EXAMPLE_MENTION_PATTERN);
          }
        }
      }
    },
  },
  {
    id: 'T3-11',
    tier: 3,
    feature: 'F12',
    features: ['F12', 'F13'],
    title: 'F12+F13: Enriched organic catalog enables Period 7 high-molecule targets in simulation',
    run: () => {
      assertGreaterOrEqual(MOLECULES.length, 195, 'enriched catalog');
      const sim = progression.simulateFullProgression(MISSIONS, MOLECULES);
      assertDeepEqual(sim.unreachedAtoms, []);
      assertDeepEqual(sim.unclaimedMissions, []);
      const maxTarget = Math.max(
        ...MISSIONS.filter((m) => m.mission_type === 'total_molecules').map((m) => m.params_json.targetCount ?? 0)
      );
      assertGreaterOrEqual(maxTarget, Math.ceil(MOLECULES.length * 0.75));
      assertGreaterOrEqual(sim.discoveredMolecules.size, maxTarget);
    },
  },
  {
    id: 'T3-12',
    tier: 3,
    feature: 'F14',
    features: ['F14', 'F15'],
    title: 'F14+F15: Completing Quiz 3D in store advances quiz_3d mission to claimable in MissionsView',
    run: () => {
      const quizMissions = MISSIONS.filter((m) => (m.mission_type as string) === 'quiz_3d');
      assertGreaterOrEqual(quizMissions.length, 1, 'quiz_3d mission required');
      const m = quizMissions[0];
      const target = m.params_json.targetCount ?? 1;

      resetStoreClean();
      const atoms = Array.from({ length: 118 }, (_, i) => i + 1).filter((z) => {
        const a = ATOM_BY_Z.get(z);
        return a && a.period <= m.required_period && z !== m.reward_atomic_number;
      });
      useGameStore.setState({ unlockedAtoms: atoms });

      const sampleMols = MOLECULES.filter((mol) => !mol.is_ion && mol.min_period_required <= 2).slice(0, target);
      for (const sm of sampleMols) {
        assert(submitQuizViaStore(sm.id, sm.name_en), `quiz submit ${sm.id}`);
      }
      assertGreaterOrEqual(getStoreQuizCount() ?? 0, target);

      const html = renderWithStoreState(
        {
          unlockedAtoms: atoms,
          ...getStoreQuizStateSlice(),
        },
        () => React.createElement(MissionsView),
        'fr'
      );
      assertIncludes(html, getMissionText(m, 'fr').title);
      assert(useGameStore.getState().claimMission(m.id), 'claim quiz_3d mission');
    },
  },
  {
    id: 'T3-13',
    tier: 3,
    feature: 'F3',
    features: ['F2', 'F3', 'F13'],
    title: 'F2+F3+F13: Daily challenge modal & store reward align with calibrated R1 economy',
    run: () => {
      const dailyNa = getExport<number>(progression, 'DAILY_MOLECULE_REWARD_NA');
      assert(typeof dailyNa === 'number' && dailyNa < 100, 'DAILY_MOLECULE_REWARD_NA calibrated');
      const modalHtml = renderWithStoreState(
        { unlockedAtoms: [1, 2, 6, 7, 8, 10] },
        () => React.createElement(DailyMoleculeModal, { open: true, onClose: () => {} }),
        'en'
      );
      assertNotIncludes(modalHtml, '+100 Nₐ');
      assertIncludes(modalHtml, `+${dailyNa}`);
    },
  },
  {
    id: 'T3-14',
    tier: 3,
    feature: 'F6',
    features: ['F6', 'F14'],
    title: 'F6+F14: Save export/import/reset round-trips both onboarding state and Quiz 3D count',
    run: () => {
      resetStoreClean();
      useGameStore.getState().chooseDifficulty('strict');
      useGameStore.setState({ unlockedAtoms: [1, 2, 6, 8] });
      assert(submitQuizViaStore('h2o', 'Eau'));

      const json = useGameStore.getState().exportSaveData();
      useGameStore.getState().resetAllProgress();
      assertEqual(useGameStore.getState().hasChosenDifficulty, false);
      assertEqual(getStoreQuizCount(), 0);

      assert(useGameStore.getState().importSaveData(json).ok);
      assertEqual(useGameStore.getState().hasChosenDifficulty, true);
      assertEqual(useGameStore.getState().difficultyMode, 'strict');
      assertEqual(getStoreQuizCount(), 1);
    },
  },
  {
    id: 'T3-15',
    tier: 3,
    feature: 'F10',
    features: ['F10', 'F11'],
    title: 'F10+F11: Multi-fragment solution molecules are accounted in Codex atom craftable-missing math',
    run: () => {
      const solutions = MOLECULES.filter((m) => (m as unknown as { is_solution?: boolean }).is_solution === true);
      assertGreaterOrEqual(solutions.length, 1, 'solution molecule required');
      const sol = solutions[0];
      const z = Number(Object.keys(sol.atom_composition)[0]);
      const allZ = new Set(Array.from({ length: 118 }, (_, i) => i + 1));
      const craftableWithZ = MOLECULES.filter(
        (m) => (m.atom_composition[z] ?? 0) > 0 && progression.isMoleculeCraftable(m, allZ, 7)
      );
      assert(craftableWithZ.some((m) => m.id === sol.id), 'solution counted in craftable molecules for atom');
    },
  },
  {
    id: 'T3-16',
    tier: 3,
    feature: 'F11',
    features: ['F4', 'F11'],
    title: 'F4+F11: fillHydrogens on multi-fragment workbench + hint purchase maintain consistent Nₐ & graph',
    run: () => {
      const getCC = getExport<unknown>(chemistry, 'getConnectedComponents');
      assert(typeof getCC === 'function', 'getConnectedComponents required');
      resetStoreClean();
      useGameStore.setState({ unlockedAtoms: [1, 2, 6, 8], naBalance: 50 });
      useGameStore.getState().addAtomAtPosition(6, [0, 0, 0]);
      useGameStore.getState().addAtomAtPosition(8, [6, 0, 0]);
      const added = useGameStore.getState().fillHydrogens();
      assertGreaterOrEqual(added, 4, 'saturates disconnected C and O fragments');

      useGameStore.getState().ensureHintTarget();
      assert(useGameStore.getState().unlockNextHintTier(false));
      assertEqual(useGameStore.getState().naBalance, 50 - progression.HINT_COSTS[1]);
    },
  },
  {
    id: 'T3-17',
    tier: 3,
    feature: 'F2',
    features: ['F2', 'F13'],
    title: 'F2+F13: All 7 gates (20 Nₐ each) unlock cleanly in full progression simulation',
    run: () => {
      const gates = MISSIONS.filter((m) => m.is_period_gate);
      assertEqual(gates.length, 7);
      for (const g of gates) assertEqual(g.reward_na, 20);
      const sim = progression.simulateFullProgression(MISSIONS, MOLECULES);
      for (const g of gates) {
        assert(!sim.unclaimedMissions.includes(g.id), `Gate ${g.id} claimed`);
      }
    },
  },
  {
    id: 'T3-18',
    tier: 3,
    feature: 'F9',
    features: ['F9', 'F12'],
    title: 'F9+F12: Enriched organic isomer families render in CodexView with all <details> closed by default',
    run: () => {
      const isomerGroups = new Set(MOLECULES.filter((m) => m.isomer_group_key).map((m) => m.isomer_group_key!));
      assertGreaterOrEqual(isomerGroups.size, 7);
      const html = renderWithStoreState({}, () => React.createElement(CodexView), 'fr');
      const details = extractTags(html, 'details');
      assertEqual(details.length, isomerGroups.size, 'every isomer group rendered as <details>');
      for (const d of details) {
        assertNotMatch(d, /\bopen\b/i, 'closed by default');
      }
    },
  },
];
