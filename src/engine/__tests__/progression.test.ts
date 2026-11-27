import { describe, expect, it } from 'vitest';
import { MISSIONS } from '../../data/missions';
import { MOLECULES } from '../../data/molecules';
import { NOBLE_GAS_BY_PERIOD } from '../../data/atoms';
import {
  buildHintTiers,
  calculatePassiveNaAvailable,
  computeDailyStreak,
  getDailyMoleculeForDate,
  PASSIVE_NA_CAP,
  PASSIVE_NA_INTERVAL_MS,
  pickHintTargetMolecule,
  simulateFullProgression,
} from '../progression';

describe('Progression Engine — 118/118 Anti-Softlock Proof', () => {
  it('has exactly 117 element-unlock missions covering Z=2..118 with zero duplicates', () => {
    expect(MISSIONS.length).toBe(117);
    const rewardZs = new Set(MISSIONS.map((m) => m.reward_atomic_number));
    expect(rewardZs.size).toBe(117);
    expect(rewardZs.has(1)).toBe(false); // H is unlocked at start
    for (let z = 2; z <= 118; z++) {
      expect(rewardZs.has(z), `Missing mission for Z=${z}`).toBe(true);
    }

    // All 7 noble gases must be period gates
    for (let p = 1; p <= 7; p++) {
      const gate = MISSIONS.find((m) => m.is_period_gate && m.required_period === p);
      expect(gate, `Missing noble gas period gate for Period ${p}`).toBeDefined();
      expect(gate!.reward_atomic_number).toBe(NOBLE_GAS_BY_PERIOD[p]);
    }
  });

  it('PROVES anti-softlock: starting from ONLY H (Z=1), ALL 118 elements are reachable with seed dataset', () => {
    const result = simulateFullProgression(MISSIONS, MOLECULES);
    expect(result.unreachedAtoms).toEqual([]);
    expect(result.unclaimedMissions).toEqual([]);
    expect(result.unlockedAtoms.size).toBe(118);
    expect(result.currentPeriod).toBe(7);
    expect(result.discoveredMolecules.size).toBe(MOLECULES.length);
  });
});

describe('Progression Engine — Daily Molecule, Hints & Passive Nₐ', () => {
  it('selects deterministic daily molecules per ISO date and varies across dates', () => {
    const m1 = getDailyMoleculeForDate('2026-05-01');
    const m1Again = getDailyMoleculeForDate('2026-05-01');
    const m2 = getDailyMoleculeForDate('2026-05-02');
    const m3 = getDailyMoleculeForDate('2026-05-03');
    expect(m1.id).toBe(m1Again.id);
    expect(m1.min_period_required).toBeLessThanOrEqual(2);
    expect(new Set([m1.id, m2.id, m3.id]).size).toBeGreaterThanOrEqual(2);
  });

  it('picks an undiscovered craftable hint target and builds 3 concrete actionable hint tiers', () => {
    const target = pickHintTargetMolecule(new Set([1]), new Set(), 1);
    expect(target?.slug).toBe('h2');

    const tiers = buildHintTiers(target!.id);
    expect(tiers.length).toBe(3);
    expect(tiers[0].cost).toBeLessThan(tiers[1].cost);
    expect(tiers[1].cost).toBeLessThan(tiers[2].cost);
    expect(tiers[0].startAtomZ).toBe(1);
    expect(tiers[0].startAtomSymbol).toBe('H');
    expect(tiers[0].content).toContain('Hydrogène (H)');
    expect(tiers[1].content).toContain('2× H');
    expect(tiers[2].content).toContain('H2');

    // Distinguishes constitutional isomers cleanly in Tier 3
    const ethanolTiers = buildHintTiers('ethanol');
    const etherTiers = buildHintTiers('dimethyl-ether');
    expect(ethanolTiers[0].startAtomSymbol).toBe('C');
    expect(ethanolTiers[2].content).toContain('C — C — O');
    expect(etherTiers[2].content).toContain('C — O — C');

    // English hint tiers produce localized starting atom, recipe, and assembly guide
    const ethanolEn = buildHintTiers('ethanol', MOLECULES, 'en');
    expect(ethanolEn.length).toBe(3);
    expect(ethanolEn[0].label).toBe('Starting clue');
    expect(ethanolEn[0].content).toContain('Carbon (C)');
    expect(ethanolEn[1].content).toContain('2× C');
    expect(ethanolEn[2].content).toContain('C — C — O');

    // Once H2 is discovered and only H is unlocked, returns null
    expect(pickHintTargetMolecule(new Set([1]), new Set(['h2']), 1)).toBeNull();
  });

  it('caps passive Nₐ recharge cleanly and never returns negative values', () => {
    const now = Date.now();
    expect(calculatePassiveNaAvailable(new Date(now).toISOString(), now)).toBe(0);
    expect(calculatePassiveNaAvailable(new Date(now + 10000).toISOString(), now)).toBe(0);
    expect(
      calculatePassiveNaAvailable(new Date(now - PASSIVE_NA_INTERVAL_MS * 2).toISOString(), now)
    ).toBe(10);
    expect(
      calculatePassiveNaAvailable(new Date(now - PASSIVE_NA_INTERVAL_MS * 100).toISOString(), now)
    ).toBe(PASSIVE_NA_CAP);
  });

  it('computes true consecutive daily streak and resets when calendar days are skipped', () => {
    expect(computeDailyStreak([], '2026-05-10')).toBe(0);
    expect(computeDailyStreak(['2026-05-08', '2026-05-09', '2026-05-10'], '2026-05-10')).toBe(3);
    // Yesterday completed, today not yet -> streak still alive
    expect(computeDailyStreak(['2026-05-08', '2026-05-09'], '2026-05-10')).toBe(2);
    // Skipped day breaks streak!
    expect(computeDailyStreak(['2026-05-01', '2026-05-10'], '2026-05-10')).toBe(1);
    expect(computeDailyStreak(['2026-05-01', '2026-05-02'], '2026-05-10')).toBe(0);
  });
});
