import { beforeEach, describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../../data/achievements';
import { MISSIONS } from '../../data/missions';
import {
  ATOM_DISCOVERY_NA,
  DAILY_MOLECULE_BONUS_NA,
  getDailyMoleculeForDate,
  getQuizMoleculeForDate,
  getTodayIsoDate,
  INITIAL_NA_BALANCE,
  PALIER_GATE_NA,
  QUIZ_3D_REWARD_NA,
} from '../../engine/progression';
import { getAchievementText, getMissionText, t } from '../../i18n';
import { useGameStore } from '../useGameStore';

describe('Zustand Game Store — End-to-End Gameplay Loop', () => {
  beforeEach(() => {
    useGameStore.getState().setLocale('fr');
    useGameStore.getState().resetAllProgress();
  });

  it('starts strictly with Hydrogen (Z=1), discovers H2, unlocks He & Period 2, then O & H2O', () => {
    const store = useGameStore.getState();
    expect(store.unlockedAtoms).toEqual([1]);
    expect(Object.keys(store.discoveredMolecules)).toEqual([]);

    // Cannot place Oxygen before unlocking it
    expect(store.addAtomAtPosition(8, [0, 0, 0])).toBe(false);

    // Place 2 bonded H atoms -> discovers Dihydrogène (H2)!
    expect(useGameStore.getState().addAtomAtPosition(1, [0, 0, 0])).toBe(true);
    const firstHId = useGameStore.getState().nodes[0].id;
    expect(useGameStore.getState().addAtomAtPosition(1, [1.2, 0, 0], firstHId)).toBe(true);

    const afterH2 = useGameStore.getState();
    expect(afterH2.discoveredMolecules['h2']).toBeDefined();
    expect(afterH2.pendingDiscovery?.molecule.slug).toBe('h2');
    expect(afterH2.unlockedAchievements).toContain('ach-first-breath');

    // Claim Period 1 Noble Gas Gate (He) -> opens Period 2! (20 palier + 1 new atom = +21 Nₐ)
    const beforeGateNa = useGameStore.getState().naBalance;
    expect(useGameStore.getState().claimMission('gate-p1')).toBe(true);
    expect(useGameStore.getState().unlockedAtoms).toContain(2);
    expect(useGameStore.getState().naBalance).toBe(
      beforeGateNa + PALIER_GATE_NA + ATOM_DISCOVERY_NA + 3 // +3 Nₐ for badge-he achievement
    );

    // Claim Period 2 Oxygen unlock mission (immediately ready after H2: 1 mission + 1 new atom = +2 Nₐ)
    const beforeOxyNa = useGameStore.getState().naBalance;
    expect(useGameStore.getState().claimMission('unlock-z8')).toBe(true);
    expect(useGameStore.getState().unlockedAtoms).toContain(8);
    expect(useGameStore.getState().naBalance).toBe(beforeOxyNa + 1 + ATOM_DISCOVERY_NA);

    // Clear workbench, place O and click "Compléter les H" -> discovers Water (H2O)!
    useGameStore.getState().clearWorkbench();
    expect(useGameStore.getState().nodes.length).toBe(0);
    expect(useGameStore.getState().addAtomAtPosition(8, [0, 0, 0])).toBe(true);
    const addedH = useGameStore.getState().fillHydrogens();
    expect(addedH).toBe(2);
    expect(useGameStore.getState().discoveredMolecules['h2o']).toBeDefined();
    expect(useGameStore.getState().currentFormula).toBe('H2O');
  });

  it('enforces Strict vs Simplified valence dynamically and supports Undo + Ring linking', () => {
    // Unlock H, O, C manually via store state for focused workbench test
    useGameStore.setState({ unlockedAtoms: [1, 2, 6, 8], difficultyMode: 'strict' });

    // Place O + 2 H (strict O max = 2)
    useGameStore.getState().addAtomAtPosition(8, [0, 0, 0]);
    const oId = useGameStore.getState().nodes[0].id;
    expect(useGameStore.getState().addAtomAtPosition(1, [1, 0, 0], oId)).toBe(true);
    expect(useGameStore.getState().addAtomAtPosition(1, [-1, 0, 0], oId)).toBe(true);
    // 3rd H on neutral O MUST be rejected in Strict mode
    expect(useGameStore.getState().addAtomAtPosition(1, [0, 1, 0], oId)).toBe(false);

    // Switch to Simplified mode anytime -> 3rd bond tolerated
    useGameStore.getState().setDifficultyMode('simplified');
    expect(useGameStore.getState().addAtomAtPosition(1, [0, 1, 0], oId)).toBe(true);
    expect(useGameStore.getState().nodes.length).toBe(4);

    // Undo removes the 3rd H
    useGameStore.getState().undo();
    expect(useGameStore.getState().nodes.length).toBe(3);

    // Build Cyclopropane through the catalog's Cyclopropene intermediate.
    useGameStore.getState().clearWorkbench();
    useGameStore.getState().addAtomAtPosition(6, [0, 0, 0]);
    const c1 = useGameStore.getState().nodes[0].id;
    useGameStore.getState().addAtomAtPosition(6, [1.5, 0, 0], c1);
    const c2 = useGameStore.getState().nodes[1].id;
    useGameStore.getState().addAtomAtPosition(6, [0.75, 1.3, 0], c2);
    const c3 = useGameStore.getState().nodes[2].id;
    // Close the ring C3 -- C1
    expect(useGameStore.getState().bondNodes(c3, c1)).toBe(true);
    // Catalog-aware Fill H: Cyclopropene (4H) then Cyclopropane (+2H)
    expect(useGameStore.getState().fillHydrogens()).toBe(4);
    expect(useGameStore.getState().discoveredMolecules['cyclopropene']).toBeDefined();
    expect(useGameStore.getState().fillHydrogens()).toBe(2);
    expect(useGameStore.getState().discoveredMolecules['cyclopropane']).toBeDefined();
  });

  it('locks ionic charge before Period 3 and discovers OH- anion once Period 3 is reached', () => {
    // In Period 1/2, charge control stays at 0
    useGameStore.setState({ unlockedAtoms: [1, 2, 8] });
    useGameStore.getState().setCharge(-1);
    expect(useGameStore.getState().charge).toBe(0);

    // Unlock Ne (Z=10) -> Period 3 active!
    useGameStore.setState({ unlockedAtoms: [1, 2, 8, 10] });
    useGameStore.getState().addAtomAtPosition(8, [0, 0, 0]);
    const oId = useGameStore.getState().nodes[0].id;
    useGameStore.getState().addAtomAtPosition(1, [1.2, 0, 0], oId);
    useGameStore.getState().setCharge(-1);

    expect(useGameStore.getState().charge).toBe(-1);
    expect(useGameStore.getState().discoveredMolecules['oh-minus']).toBeDefined();
    expect(useGameStore.getState().unlockedAchievements).toContain('ach-ion');
  });

  it('supports gradual lightbulb hints with free recharge and Nₐ deduction', () => {
    useGameStore.getState().ensureHintTarget();
    expect(useGameStore.getState().activeHint?.targetMoleculeId).toBe('h2');
    expect(useGameStore.getState().activeHint?.unlockedLevel).toBe(0);

    // Free hint unlocks level 1 without spending Nₐ (starts at INITIAL_NA_BALANCE = 15)
    const initialNa = useGameStore.getState().naBalance;
    expect(initialNa).toBe(INITIAL_NA_BALANCE);
    expect(useGameStore.getState().unlockNextHintTier(true)).toBe(true);
    expect(useGameStore.getState().activeHint?.unlockedLevel).toBe(1);
    expect(useGameStore.getState().naBalance).toBe(initialNa);

    // Second free hint immediately blocked by cooldown
    expect(useGameStore.getState().unlockNextHintTier(true)).toBe(false);

    // Buying level 2 (cost 20) fails with only 15 Nₐ, then succeeds once balance >= 20
    expect(useGameStore.getState().unlockNextHintTier(false)).toBe(false);
    useGameStore.setState({ naBalance: 25 });
    expect(useGameStore.getState().unlockNextHintTier(false)).toBe(true);
    expect(useGameStore.getState().activeHint?.unlockedLevel).toBe(2);
    expect(useGameStore.getState().naBalance).toBe(5);
  });

  it('matches disconnected solution nacl-aq and rejects unmatched disconnected graphs', () => {
    useGameStore.setState({ unlockedAtoms: [1, 6, 11, 17], difficultyMode: 'simplified' });

    // Unconnected C + C should NOT match any catalog molecule
    expect(useGameStore.getState().addAtomAtPosition(6, [0, 0, 0])).toBe(true);
    expect(useGameStore.getState().addAtomAtPosition(6, [3, 0, 0])).toBe(true);
    expect(useGameStore.getState().lastMatchedMoleculeId).toBeNull();

    // Disconnected Na + Cl solution matches nacl-aq
    useGameStore.getState().clearWorkbench();
    expect(useGameStore.getState().addAtomAtPosition(11, [0, 0, 0])).toBe(true);
    expect(useGameStore.getState().addAtomAtPosition(17, [3, 0, 0])).toBe(true);
    expect(useGameStore.getState().lastMatchedMoleculeId).toBe('nacl-aq');
    expect(useGameStore.getState().discoveredMolecules['nacl-aq']).toBeDefined();
  });

  it('supports submitQuiz3DAnswer without infinite farming and awards calibrated Daily bonus', () => {
    const startNa = useGameStore.getState().naBalance;
    expect(useGameStore.getState().submitQuiz3DAnswer('unknown-id', 'water')).toEqual({
      correct: false,
      rewardNa: 0,
      alreadySolved: false,
    });
    expect(useGameStore.getState().submitQuiz3DAnswer('h2o', 'methane')).toEqual({
      correct: false,
      rewardNa: 0,
      alreadySolved: false,
    });

    // First solve awards QUIZ_3D_REWARD_NA (5)
    expect(useGameStore.getState().submitQuiz3DAnswer('h2o', 'Eau')).toEqual({
      correct: true,
      rewardNa: QUIZ_3D_REWARD_NA,
      alreadySolved: false,
    });
    expect(useGameStore.getState().naBalance).toBe(startNa + QUIZ_3D_REWARD_NA);
    expect(useGameStore.getState().quizCompletionsCount).toBe(1);
    expect(useGameStore.getState().solvedQuizMoleculeIds).toEqual(['h2o']);

    // Re-solving same molecule increments count but awards 0 Nₐ
    expect(useGameStore.getState().submitQuiz3DAnswer('h2o', 'H₂O')).toEqual({
      correct: true,
      rewardNa: 0,
      alreadySolved: true,
    });
    expect(useGameStore.getState().naBalance).toBe(startNa + QUIZ_3D_REWARD_NA);
    expect(useGameStore.getState().quizCompletionsCount).toBe(2);

    // Daily Molecule bonus awards DAILY_MOLECULE_BONUS_NA (10) via applyGraphUpdate
    const today = getTodayIsoDate();
    const dailyMol = getDailyMoleculeForDate(today);
    useGameStore.setState({
      unlockedAtoms: [1, 2, 6, 7, 8, 9, 10],
      unlockedAchievements: ACHIEVEMENTS.map((a) => a.id),
      discoveredMolecules: {
        [dailyMol.id]: {
          moleculeId: dailyMol.id,
          discoveredAt: new Date().toISOString(),
          discoveredVia: 'sandbox',
        },
      },
    });
    const beforeDailyNa = useGameStore.getState().naBalance;
    useGameStore.getState().loadMoleculeInLab(dailyMol.id);
    const firstEdge = useGameStore.getState().edges[0];
    expect(firstEdge).toBeDefined();
    useGameStore.getState().removeEdge(firstEdge.id);
    expect(useGameStore.getState().bondNodes(firstEdge.source, firstEdge.target)).toBe(true);
    expect(useGameStore.getState().completedDailyDates).toContain(today);
    expect(useGameStore.getState().naBalance).toBe(beforeDailyNa + DAILY_MOLECULE_BONUS_NA);
  });

  it('recognizes a disconnected aqueous solution and awards the daily 3D quiz only once', () => {
    useGameStore.setState({ unlockedAtoms: [1, 8, 11], difficultyMode: 'simplified' });
    expect(useGameStore.getState().addAtomAtPosition(11, [0, 0, 0])).toBe(true);
    expect(useGameStore.getState().addAtomAtPosition(8, [3, 0, 0])).toBe(true);
    const oxygenId = useGameStore.getState().nodes[1].id;
    expect(useGameStore.getState().addAtomAtPosition(1, [4, 0, 0], oxygenId)).toBe(true);
    expect(useGameStore.getState().discoveredMolecules['naoh-aq']).toBeDefined();

    const quizMolecule = getQuizMoleculeForDate(
      getTodayIsoDate(),
      new Set(useGameStore.getState().unlockedAtoms)
    );
    const initialBalance = useGameStore.getState().naBalance;
    expect(useGameStore.getState().submitQuizAnswer('incorrect')).toBe(false);
    expect(useGameStore.getState().naBalance).toBe(initialBalance);
    expect(useGameStore.getState().submitQuizAnswer(quizMolecule.name_fr)).toBe(true);
    expect(useGameStore.getState().naBalance).toBe(initialBalance + 5);
    expect(useGameStore.getState().submitQuizAnswer(quizMolecule.formula)).toBe(false);
  });

  it('keeps the same accessible daily 3D quiz after the player unlocks more atoms', () => {
    useGameStore.setState({ unlockedAtoms: [1, 6, 8] });
    const firstMoleculeId = useGameStore.getState().ensureQuizChallenge();
    const firstMolecule = getQuizMoleculeForDate(
      getTodayIsoDate(),
      new Set([1, 6, 8])
    );
    const initialBalance = useGameStore.getState().naBalance;
    expect(firstMolecule.id).toBe(firstMoleculeId);

    useGameStore.setState({ unlockedAtoms: [1, 6, 8, 10, 11, 17] });
    expect(useGameStore.getState().ensureQuizChallenge()).toBe(firstMoleculeId);
    expect(useGameStore.getState().quizChallengeDate).toBe(getTodayIsoDate());
    expect(useGameStore.getState().quizMoleculeId).toBe(firstMoleculeId);
    expect(useGameStore.getState().submitQuizAnswer(firstMolecule.name_fr)).toBe(true);
    expect(useGameStore.getState().naBalance).toBeGreaterThanOrEqual(initialBalance + 5);
  });

  it('supports moving atoms with undo snapshot and magnetic snap-bonding on drop', () => {
    // Place two separate unbonded H atoms
    expect(useGameStore.getState().addAtomAtPosition(1, [-2, 0, 0])).toBe(true);
    expect(useGameStore.getState().addAtomAtPosition(1, [2, 0, 0])).toBe(true);
    expect(useGameStore.getState().edges.length).toBe(0);

    const [h1, h2] = useGameStore.getState().nodes;
    useGameStore.getState().beginAtomMove();
    useGameStore.getState().moveAtomPosition(h2.id, [-1, 0, 0]);
    expect(useGameStore.getState().finishAtomMove(h2.id, h1.id)).toBe(true);

    expect(useGameStore.getState().edges.length).toBe(1);
    expect(useGameStore.getState().discoveredMolecules['h2']).toBeDefined();

    // Single Undo restores pre-move state
    useGameStore.getState().undo();
    expect(useGameStore.getState().edges.length).toBe(0);
  });

  it('supports resetCharge and catalog-aware Fill H through Benzene, Cyclohexene, and Cyclohexane', () => {
    useGameStore.setState({ unlockedAtoms: [1, 2, 6, 8, 10] });
    useGameStore.getState().setCharge(-1);
    expect(useGameStore.getState().charge).toBe(-1);
    useGameStore.getState().resetCharge();
    expect(useGameStore.getState().charge).toBe(0);

    // Build a 6-carbon ring and hydrogenate through the catalogued intermediates.
    useGameStore.getState().addAtomAtPosition(6, [0, 0, 0]);
    for (let i = 0; i < 5; i++) {
      const prevId = useGameStore.getState().nodes[i].id;
      useGameStore.getState().addAtomAtPosition(6, [i + 1, 0, 0], prevId);
    }
    const firstC = useGameStore.getState().nodes[0].id;
    const lastC = useGameStore.getState().nodes[5].id;
    expect(useGameStore.getState().bondNodes(lastC, firstC)).toBe(true);

    expect(useGameStore.getState().fillHydrogens()).toBe(6);
    expect(useGameStore.getState().discoveredMolecules['benzene']).toBeDefined();

    expect(useGameStore.getState().fillHydrogens()).toBe(4);
    expect(useGameStore.getState().discoveredMolecules['cyclohexene']).toBeDefined();
    expect(useGameStore.getState().fillHydrogens()).toBe(2);
    expect(useGameStore.getState().discoveredMolecules['cyclohexane']).toBeDefined();
  });

  it('switches locale between French and English and translates UI, missions, and achievements', () => {
    expect(useGameStore.getState().locale).toBe('fr');
    expect(t('nav.lab')).toBe('Laboratoire');

    useGameStore.getState().setLocale('en');
    expect(useGameStore.getState().locale).toBe('en');
    expect(t('nav.lab')).toBe('Lab');
    expect(t('lab.tools.neutral')).toBe('Neutral');

    const gateP1 = MISSIONS.find((m) => m.id === 'gate-p1')!;
    const missionEn = getMissionText(gateP1, 'en');
    expect(missionEn.title).toContain('Helium');
    expect(missionEn.description).toContain('Helium (He)');

    const achFirst = ACHIEVEMENTS.find((a) => a.code === 'first_breath')!;
    const achEn = getAchievementText(achFirst, 'en');
    expect(achEn.title).toBe('First Breath');
  });

  it('exports and imports player save data cleanly while rejecting invalid JSON', () => {
    useGameStore.setState({
      unlockedAtoms: [1, 2, 6, 8],
      naBalance: 250,
      difficultyMode: 'strict',
      locale: 'en',
      quizCompletionsCount: 3,
      solvedQuizMoleculeIds: ['h2o', 'co2'],
      discoveredMolecules: {
        h2: { moleculeId: 'h2', discoveredAt: '2026-05-01T00:00:00.000Z', discoveredVia: 'sandbox' },
      },
    });

    const exported = useGameStore.getState().exportSaveData();
    useGameStore.getState().resetAllProgress();
    expect(useGameStore.getState().unlockedAtoms).toEqual([1]);
    expect(useGameStore.getState().naBalance).toBe(INITIAL_NA_BALANCE);
    expect(useGameStore.getState().quizCompletionsCount).toBe(0);
    expect(useGameStore.getState().solvedQuizMoleculeIds).toEqual([]);

    // Invalid payloads rejected safely
    expect(useGameStore.getState().importSaveData('{bad json')).toMatchObject({ ok: false });
    expect(useGameStore.getState().importSaveData('{}')).toMatchObject({ ok: false });

    // Valid round-trip restores full progress
    expect(useGameStore.getState().importSaveData(exported)).toEqual({ ok: true });
    const restored = useGameStore.getState();
    expect(restored.unlockedAtoms).toEqual([1, 2, 6, 8]);
    expect(restored.naBalance).toBe(250);
    expect(restored.difficultyMode).toBe('strict');
    expect(restored.locale).toBe('en');
    expect(restored.quizCompletionsCount).toBe(3);
    expect(restored.solvedQuizMoleculeIds).toEqual(['h2o', 'co2']);
    expect(restored.discoveredMolecules['h2']).toBeDefined();
  });
});
