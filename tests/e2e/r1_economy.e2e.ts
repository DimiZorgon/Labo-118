import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ACHIEVEMENTS } from '../../src/data/achievements';
import { MISSIONS } from '../../src/data/missions';
import { MOLECULES, MOLECULE_BY_ID } from '../../src/data/molecules';
import * as progression from '../../src/engine/progression';
import { useGameStore } from '../../src/store/useGameStore';
import { buildMoleculeOnWorkbench, resetStore } from './helpers/storeHelper';

const prog = progression as Record<string, unknown>;

describe('R1 — F1: Economy Constants & Calibrated Nₐ Rewards', () => {
  beforeEach(() => {
    resetStore('fr');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('T1-F1-01: exports calibrated R1 economy constants from progression.ts', () => {
    expect(prog.ATOM_DISCOVERY_NA).toBe(1);
    expect(prog.PALIER_GATE_NA).toBe(20);
    expect(prog.DAILY_MOLECULE_BONUS_NA).toBe(10);
    expect(prog.QUIZ_3D_REWARD_NA).toBe(5);
    expect(prog.INITIAL_NA_BALANCE).toBe(15);
  });

  it('T1-F1-02: fresh store starts with INITIAL_NA_BALANCE (15) and only Hydrogen (Z=1)', () => {
    const state = useGameStore.getState();
    expect(state.unlockedAtoms).toEqual([1]);
    expect(state.naBalance).toBe(15);
  });

  it('T1-F1-03: all catalog molecules have calibrated reward_na in {1,2,3,5,8} matching difficulty tier', () => {
    const tierRewards: Record<number, number> = { 1: 1, 2: 2, 3: 3, 4: 5, 5: 8 };
    const h2 = MOLECULE_BY_ID.get('h2');
    expect(h2?.reward_na).toBe(1);

    for (const mol of MOLECULES) {
      expect([1, 2, 3, 5, 8]).toContain(mol.reward_na);
      if (mol.difficulty_tier in tierRewards) {
        expect(mol.reward_na, `Molecule ${mol.slug} tier ${mol.difficulty_tier}`).toBe(
          tierRewards[mol.difficulty_tier]
        );
      }
    }
  });

  it('T1-F1-04: all 117 missions have reward_na strictly in {1,3,5,10} (standard) or 20 (period gate)', () => {
    expect(MISSIONS.length).toBe(117);
    for (const mission of MISSIONS) {
      if (mission.is_period_gate) {
        expect(mission.reward_na, `Gate ${mission.id}`).toBe(20);
      } else {
        expect([1, 3, 5, 10], `Mission ${mission.id}`).toContain(mission.reward_na);
      }
    }
  });

  it('T1-F1-05: achievements & noble badges are scaled coherently within 2..25 Nₐ', () => {
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(10);
    for (const ach of ACHIEVEMENTS) {
      expect(ach.reward_na, `Achievement ${ach.id}`).toBeGreaterThanOrEqual(2);
      expect(ach.reward_na, `Achievement ${ach.id}`).toBeLessThanOrEqual(25);
    }
    const badgeIds = ['badge-he', 'badge-ne', 'badge-ar', 'badge-kr', 'badge-xe', 'badge-rn', 'badge-og'];
    const badgeRewards = badgeIds.map((id) => {
      const found = ACHIEVEMENTS.find((a) => a.id === id);
      expect(found, `Missing noble badge ${id}`).toBeDefined();
      return found!.reward_na;
    });
    for (let i = 1; i < badgeRewards.length; i++) {
      expect(badgeRewards[i]).toBeGreaterThanOrEqual(badgeRewards[i - 1]);
    }
  });

  it('T1-F1-06: store payouts award calibrated Nₐ for molecule discovery, atom unlock, gate, and daily challenge', () => {
    const atomDiscoveryNa = prog.ATOM_DISCOVERY_NA as number;
    const palierGateNa = prog.PALIER_GATE_NA as number;
    const dailyBonusNa = prog.DAILY_MOLECULE_BONUS_NA as number;
    expect(atomDiscoveryNa).toBe(1);
    expect(palierGateNa).toBe(20);
    expect(dailyBonusNa).toBe(10);

    const startNa = useGameStore.getState().naBalance;
    expect(startNa).toBe(15);

    // 1. Discover H2
    const achBeforeH2 = new Set(useGameStore.getState().unlockedAchievements);
    const h2 = buildMoleculeOnWorkbench('h2');
    const achAfterH2 = useGameStore.getState().unlockedAchievements;
    const h2AchBonus = achAfterH2
      .filter((id) => !achBeforeH2.has(id))
      .reduce((sum, id) => sum + (ACHIEVEMENTS.find((a) => a.id === id)?.reward_na ?? 0), 0);
    expect(useGameStore.getState().naBalance).toBe(startNa + h2.reward_na + h2AchBonus);

    // 2. Claim Period 1 Gate (unlocks He, Z=2)
    const beforeGateNa = useGameStore.getState().naBalance;
    const achBeforeGate = new Set(useGameStore.getState().unlockedAchievements);
    expect(useGameStore.getState().claimMission('gate-p1')).toBe(true);
    const gateAchBonus = useGameStore.getState().unlockedAchievements
      .filter((id) => !achBeforeGate.has(id))
      .reduce((sum, id) => sum + (ACHIEVEMENTS.find((a) => a.id === id)?.reward_na ?? 0), 0);
    const gateMission = MISSIONS.find((m) => m.id === 'gate-p1')!;
    expect(gateMission.reward_na).toBe(20);
    expect(useGameStore.getState().naBalance).toBe(
      beforeGateNa + gateMission.reward_na + atomDiscoveryNa + gateAchBonus
    );

    // 3. Unlock Period 3 and complete Daily Molecule
    useGameStore.setState({
      unlockedAtoms: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    });
    const today = progression.getTodayIsoDate();
    const dailyMol = progression.getDailyMoleculeForDate(today, MOLECULES);
    const beforeDailyNa = useGameStore.getState().naBalance;
    const achBeforeDaily = new Set(useGameStore.getState().unlockedAchievements);
    buildMoleculeOnWorkbench(dailyMol.id, { clearFirst: true, unlockRequired: true });
    const dailyAchBonus = useGameStore.getState().unlockedAchievements
      .filter((id) => !achBeforeDaily.has(id))
      .reduce((sum, id) => sum + (ACHIEVEMENTS.find((a) => a.id === id)?.reward_na ?? 0), 0);

    expect(useGameStore.getState().completedDailyDates).toContain(today);
    expect(useGameStore.getState().naBalance).toBe(
      beforeDailyNa + dailyMol.reward_na + dailyBonusNa + dailyAchBonus
    );
  });

  it('T2-F1-01: re-building an already-discovered molecule awards 0 Nₐ and sets pendingDiscovery to null', () => {
    buildMoleculeOnWorkbench('h2');
    useGameStore.getState().dismissDiscovery();
    const balanceAfterFirst = useGameStore.getState().naBalance;

    useGameStore.getState().clearWorkbench();
    buildMoleculeOnWorkbench('h2');
    expect(useGameStore.getState().naBalance).toBe(balanceAfterFirst);
    expect(useGameStore.getState().pendingDiscovery).toBeNull();
  });

  it('T2-F1-02: re-claiming an already-claimed mission returns false and leaves naBalance unchanged', () => {
    buildMoleculeOnWorkbench('h2');
    expect(useGameStore.getState().claimMission('gate-p1')).toBe(true);
    const balanceAfterClaim = useGameStore.getState().naBalance;

    expect(useGameStore.getState().claimMission('gate-p1')).toBe(false);
    expect(useGameStore.getState().naBalance).toBe(balanceAfterClaim);
  });

  it('T2-F1-03: importSaveData clamps negative naBalance to 0, floors floats, and defaults missing to INITIAL_NA_BALANCE (15)', () => {
    expect(useGameStore.getState().importSaveData(JSON.stringify({ unlockedAtoms: [1], naBalance: -50 })).ok).toBe(
      true
    );
    expect(useGameStore.getState().naBalance).toBe(0);

    expect(useGameStore.getState().importSaveData(JSON.stringify({ unlockedAtoms: [1], naBalance: 19.9 })).ok).toBe(
      true
    );
    expect(useGameStore.getState().naBalance).toBe(19);

    expect(useGameStore.getState().importSaveData(JSON.stringify({ unlockedAtoms: [1] })).ok).toBe(true);
    expect(useGameStore.getState().naBalance).toBe(15);
  });

  it('T2-F1-04: auto-unlock isomers do not double-pay Nₐ beyond parent molecule reward', () => {
    const withAutoIsomers = MOLECULES.find((m) => m.auto_unlock_isomers && m.auto_unlock_isomers.length > 0);
    expect(withAutoIsomers).toBeDefined();
    const mol = withAutoIsomers!;

    useGameStore.setState({ naBalance: 15 });
    const achBefore = new Set(useGameStore.getState().unlockedAchievements);
    buildMoleculeOnWorkbench(mol.id, { unlockRequired: true });
    const achBonus = useGameStore.getState().unlockedAchievements
      .filter((id) => !achBefore.has(id))
      .reduce((sum, id) => sum + (ACHIEVEMENTS.find((a) => a.id === id)?.reward_na ?? 0), 0);

    expect(useGameStore.getState().naBalance).toBe(15 + mol.reward_na + achBonus);
    expect(useGameStore.getState().pendingDiscovery?.rewardNa).toBe(mol.reward_na);
  });

  it('T2-F1-05: daily bonus (10 Nₐ) is paid only once per calendar day; same-day rebuild yields 0 Nₐ', () => {
    const dailyBonusNa = prog.DAILY_MOLECULE_BONUS_NA as number;
    expect(dailyBonusNa).toBe(10);

    useGameStore.setState({ unlockedAtoms: [1, 2, 6, 7, 8, 9, 10] });
    const today = progression.getTodayIsoDate();
    const dailyMol = progression.getDailyMoleculeForDate(today, MOLECULES);

    buildMoleculeOnWorkbench(dailyMol.id, { unlockRequired: true });
    useGameStore.getState().dismissDiscovery();
    const afterFirstDaily = useGameStore.getState().naBalance;

    useGameStore.getState().clearWorkbench();
    buildMoleculeOnWorkbench(dailyMol.id, { unlockRequired: true });
    expect(useGameStore.getState().naBalance).toBe(afterFirstDaily);
    expect(useGameStore.getState().pendingDiscovery).toBeNull();
  });
});

describe('R1 — F2: Hint Costs Unchanged & Passive Nₐ Interval Doubled', () => {
  beforeEach(() => {
    resetStore('fr');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('T1-F2-01: HINT_COSTS remains { 1: 10, 2: 20, 3: 35 } and FREE_HINT_COOLDOWN_MS remains 5 minutes', () => {
    expect(progression.HINT_COSTS).toEqual({ 1: 10, 2: 20, 3: 35 });
    expect(progression.FREE_HINT_COOLDOWN_MS).toBe(5 * 60 * 1000);
  });

  it('T1-F2-02: store deducts exact unchanged hint costs 10, 20, 35 across 3 hint levels', () => {
    useGameStore.setState({ naBalance: 100 });
    useGameStore.getState().ensureHintTarget();
    expect(useGameStore.getState().activeHint).not.toBeNull();

    expect(useGameStore.getState().unlockNextHintTier(false)).toBe(true);
    expect(useGameStore.getState().naBalance).toBe(90);

    expect(useGameStore.getState().unlockNextHintTier(false)).toBe(true);
    expect(useGameStore.getState().naBalance).toBe(70);

    expect(useGameStore.getState().unlockNextHintTier(false)).toBe(true);
    expect(useGameStore.getState().naBalance).toBe(35);
  });

  it('T1-F2-03: PASSIVE_NA_INTERVAL_MS is doubled to 6 minutes (360_000 ms) with step 5 and cap 30', () => {
    expect(progression.PASSIVE_NA_INTERVAL_MS).toBe(6 * 60 * 1000);
    expect(progression.PASSIVE_NA_STEP).toBe(5);
    expect(progression.PASSIVE_NA_CAP).toBe(30);
  });

  it('T1-F2-04: passive Nₐ accrues +5 per 6 minutes up to 30 Nₐ', () => {
    const t0 = new Date('2026-06-15T12:00:00.000Z').getTime();
    const t0Iso = new Date(t0).toISOString();
    expect(progression.calculatePassiveNaAvailable(t0Iso, t0 + 18 * 60 * 1000)).toBe(15);
    expect(progression.calculatePassiveNaAvailable(t0Iso, t0 + 36 * 60 * 1000)).toBe(30);
  });

  it('T1-F2-05: claimPassiveNa() credits store after 12 min (+10) and resets timer immediately', () => {
    vi.useFakeTimers();
    const start = new Date('2026-06-15T12:00:00.000Z');
    vi.setSystemTime(start);
    useGameStore.setState({ lastPassiveClaimAt: start.toISOString(), naBalance: 15 });

    vi.advanceTimersByTime(12 * 60 * 1000);
    const gained = useGameStore.getState().claimPassiveNa();
    expect(gained).toBe(10);
    expect(useGameStore.getState().naBalance).toBe(25);
    expect(useGameStore.getState().claimPassiveNa()).toBe(0);
  });

  it('T2-F2-01: passive boundary 6 min - 1 ms (359_999 ms) yields 0 Nₐ', () => {
    const t0 = new Date('2026-06-15T12:00:00.000Z').getTime();
    expect(progression.calculatePassiveNaAvailable(new Date(t0).toISOString(), t0 + 359_999)).toBe(0);
  });

  it('T2-F2-02: passive boundary exactly 6 min (360_000 ms) yields step 5 Nₐ', () => {
    const t0 = new Date('2026-06-15T12:00:00.000Z').getTime();
    expect(progression.calculatePassiveNaAvailable(new Date(t0).toISOString(), t0 + 360_000)).toBe(5);
  });

  it('T2-F2-03: passive boundary exactly 36 min (2_160_000 ms) hits exact cap 30 Nₐ', () => {
    const t0 = new Date('2026-06-15T12:00:00.000Z').getTime();
    expect(progression.calculatePassiveNaAvailable(new Date(t0).toISOString(), t0 + 36 * 60 * 1000)).toBe(30);
  });

  it('T2-F2-04: passive boundary 120 min (7_200_000 ms) stays capped at 30 Nₐ', () => {
    const t0 = new Date('2026-06-15T12:00:00.000Z').getTime();
    expect(progression.calculatePassiveNaAvailable(new Date(t0).toISOString(), t0 + 120 * 60 * 1000)).toBe(30);
  });

  it('T2-F2-05: future or malformed lastClaimIso returns 0 (never negative or NaN)', () => {
    const now = new Date('2026-06-15T12:00:00.000Z').getTime();
    expect(progression.calculatePassiveNaAvailable('not-a-date', now)).toBe(0);
    expect(progression.calculatePassiveNaAvailable(new Date(now + 60_000).toISOString(), now)).toBe(0);
  });

  it('T2-F2-06: paid hint rejects at cost - 1, succeeds at exact cost; free cooldown 5m-1ms vs 5m', () => {
    vi.useFakeTimers();
    const start = new Date('2026-06-15T12:00:00.000Z');
    vi.setSystemTime(start);

    useGameStore.setState({ naBalance: 9 });
    useGameStore.getState().ensureHintTarget();
    expect(useGameStore.getState().unlockNextHintTier(false)).toBe(false);
    expect(useGameStore.getState().naBalance).toBe(9);

    useGameStore.setState({ naBalance: 10 });
    expect(useGameStore.getState().unlockNextHintTier(false)).toBe(true);
    expect(useGameStore.getState().naBalance).toBe(0);

    // Free hint cooldown check
    expect(useGameStore.getState().unlockNextHintTier(true)).toBe(true);
    const lastFree = useGameStore.getState().lastFreeHintAt;
    expect(lastFree).not.toBeNull();
    expect(progression.getFreeHintRemainingMs(lastFree, start.getTime() + 5 * 60 * 1000 - 1)).toBe(1);
    expect(progression.getFreeHintRemainingMs(lastFree, start.getTime() + 5 * 60 * 1000)).toBe(0);
  });
});
