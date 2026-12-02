import { useMemo, useState } from 'react';
import { Award, CheckCircle2, Crown, Lock, Sparkles, Trophy } from 'lucide-react';
import { ATOM_BY_Z, NOBLE_GAS_BY_PERIOD } from '../../data/atoms';
import { ACHIEVEMENTS } from '../../data/achievements';
import { MISSIONS } from '../../data/missions';
import { MOLECULES } from '../../data/molecules';
import {
  computeCurrentPeriod,
  evaluateAchievementProgress,
  evaluateMissionProgress,
} from '../../engine/progression';
import { getAchievementText, getAtomName, getMissionText, t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { getContrastTextColor } from '../../utils/colorContrast';
import { NeoButton } from '../ui/NeoButton';

export function MissionsView() {
  const unlockedAtoms = useGameStore((s) => s.unlockedAtoms);
  const discoveredMolecules = useGameStore((s) => s.discoveredMolecules);
  const claimedMissions = useGameStore((s) => s.claimedMissions);
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements);
  const completedDailyDates = useGameStore((s) => s.completedDailyDates);
  const completedQuizDates = useGameStore((s) => s.completedQuizDates);
  const quizCompletionsCount = useGameStore((s) => s.quizCompletionsCount);
  const locale = useGameStore((s) => s.locale);
  const claimMission = useGameStore((s) => s.claimMission);

  const [showClaimed, setShowClaimed] = useState(false);

  const unlockedSet = useMemo(() => new Set(unlockedAtoms), [unlockedAtoms]);
  const discoveredSet = useMemo(() => new Set(Object.keys(discoveredMolecules)), [discoveredMolecules]);
  const currentPeriod = useMemo(() => computeCurrentPeriod(unlockedSet), [unlockedSet]);

  const progressSnapshot = useMemo(
    () => ({
      unlockedAtoms: unlockedSet,
      discoveredMolecules: discoveredSet,
      currentPeriod,
      dailyCompletionsCount: completedDailyDates.length,
      quizCompletionsCount: Math.max(quizCompletionsCount, completedQuizDates.length),
    }),
    [
      unlockedSet,
      discoveredSet,
      currentPeriod,
      completedDailyDates,
      quizCompletionsCount,
      completedQuizDates,
    ]
  );

  const evaluatedMissions = useMemo(() => {
    return MISSIONS.map((m) => {
      const ev = evaluateMissionProgress(m, progressSnapshot, MOLECULES);
      const isClaimed = claimedMissions.includes(m.id);
      const isPeriodUnlocked = m.required_period <= currentPeriod;
      const isClaimable = isPeriodUnlocked && !isClaimed && ev.isComplete;
      return { mission: m, ...ev, isClaimed, isPeriodUnlocked, isClaimable };
    });
  }, [progressSnapshot, currentPeriod, claimedMissions]);

  // Active Noble Gas Period Gate prioritized on top
  const activeGate = useMemo(
    () =>
      evaluatedMissions.find(
        (item) => item.mission.is_period_gate && !item.isClaimed && item.isPeriodUnlocked
      ) ?? null,
    [evaluatedMissions]
  );

  // Active regular missions in unlocked periods, sorted: claimable first, then closest to completion
  const activeRegularMissions = useMemo(() => {
    return evaluatedMissions
      .filter(
        (item) =>
          item.isPeriodUnlocked &&
          !item.isClaimed &&
          item.mission.id !== activeGate?.mission.id
      )
      .sort((a, b) => {
        if (a.isClaimable !== b.isClaimable) return a.isClaimable ? -1 : 1;
        const pctA = a.progress / Math.max(1, a.target);
        const pctB = b.progress / Math.max(1, b.target);
        if (pctA !== pctB) return pctB - pctA;
        return a.mission.sort_order - b.mission.sort_order;
      });
  }, [evaluatedMissions, activeGate]);

  const claimedList = useMemo(
    () => evaluatedMissions.filter((item) => item.isClaimed),
    [evaluatedMissions]
  );

  const nobleBadges = useMemo(
    () => ACHIEVEMENTS.filter((a) => a.is_noble_badge),
    []
  );
  const standardAchievements = useMemo(
    () => ACHIEVEMENTS.filter((a) => !a.is_noble_badge),
    []
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-3 sm:space-y-6 sm:p-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
            {t('missions.title', undefined, locale)}
          </h1>
          <p className="text-xs font-semibold text-zinc-700 sm:text-sm">
            {t(
              'missions.subtitle',
              { period: currentPeriod, claimed: claimedMissions.length, total: MISSIONS.length },
              locale
            )}
          </p>
        </div>

        <NeoButton
          size="sm"
          onClick={() => setShowClaimed((v) => !v)}
          className="touch-target w-full shrink-0 sm:w-auto"
        >
          {showClaimed
            ? t('missions.hideClaimed', { count: claimedList.length }, locale)
            : t('missions.showClaimed', { count: claimedList.length }, locale)}
        </NeoButton>
      </div>

      {/* Mission de palier Gaz Noble mise en avant */}
      {activeGate && (() => {
        const gateText = getMissionText(activeGate.mission, locale);
        const gateAtom = activeGate.mission.reward_atomic_number
          ? ATOM_BY_Z.get(activeGate.mission.reward_atomic_number)
          : undefined;
        return (
          <section aria-labelledby="active-gate-heading">
            <div className="neo-card bg-gradient-to-r from-violet-100 via-amber-100 to-emerald-100 p-3.5 sm:p-5">
              <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:gap-4">
                <div className="min-w-0 space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-zinc-900 bg-violet-600 px-2.5 py-0.5 font-mono text-xs font-extrabold text-white">
                    <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                    {t(
                      'missions.periodGateBadge',
                      { period: activeGate.mission.required_period },
                      locale
                    )}
                  </span>
                  <h2
                    id="active-gate-heading"
                    className="break-words font-display text-lg font-bold text-zinc-900 sm:text-xl"
                  >
                    {gateText.title}
                  </h2>
                  <p className="max-w-2xl break-words text-xs text-zinc-800 sm:text-sm">{gateText.description}</p>
                </div>

                <div className="flex w-full flex-col items-start gap-2 sm:w-auto sm:shrink-0 sm:items-end">
                  {gateAtom && (
                    <span className="rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-1 font-mono text-xs font-bold">
                      {t(
                        'missions.unlocksAtom',
                        { symbol: gateAtom.symbol, name: getAtomName(gateAtom, locale) },
                        locale
                      )}
                    </span>
                  )}
                  {activeGate.isClaimable ? (
                    <NeoButton
                      variant="emerald"
                      onClick={() => claimMission(activeGate.mission.id)}
                      className="touch-target w-full sm:w-auto"
                    >
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      {t('missions.claim', undefined, locale)} (+{activeGate.mission.reward_na} Nₐ)
                    </NeoButton>
                  ) : (
                    <span className="rounded-lg border-2 border-zinc-900 bg-white px-3 py-1.5 font-mono text-sm font-extrabold">
                      {Math.min(activeGate.progress, activeGate.target)} / {activeGate.target}
                    </span>
                  )}
                </div>
              </div>

              {activeGate.secondaryTarget !== undefined && (
                <div className="mt-2.5 space-y-1">
                  <p className="text-right font-mono text-xs font-bold text-zinc-700">
                    {t(
                      'missions.moleculeProgress',
                      {
                        progress: Math.min(
                          activeGate.secondaryProgress ?? 0,
                          activeGate.secondaryTarget
                        ),
                        target: activeGate.secondaryTarget,
                      },
                      locale
                    )}
                  </p>
                  <div className="h-2.5 w-full overflow-hidden rounded-full border border-zinc-900 bg-white">
                    <div
                      className="h-full w-full origin-left bg-emerald-500 motion-safe:transition-transform motion-safe:duration-200"
                      style={{
                        transform: `scaleX(${
                          Math.min(
                            activeGate.secondaryProgress ?? 0,
                            activeGate.secondaryTarget
                          ) / activeGate.secondaryTarget
                        })`,
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="mt-3.5 h-3.5 w-full overflow-hidden rounded-full border-2 border-zinc-900 bg-white sm:mt-4">
                <div
                  className="h-full w-full origin-left bg-violet-500 motion-safe:transition-transform motion-safe:duration-200"
                  style={{
                    transform: `scaleX(${Math.min(1, activeGate.progress / Math.max(1, activeGate.target))})`,
                  }}
                />
              </div>
            </div>
          </section>
        );
      })()}

      {/* Missions actives de déblocage d'éléments */}
      <section aria-labelledby="active-missions-heading" className="space-y-3">
        <h2 id="active-missions-heading" className="font-display text-lg font-bold text-zinc-900">
          {t('missions.activeHeading', { count: activeRegularMissions.length }, locale)}
        </h2>

        {activeRegularMissions.length === 0 ? (
          <div className="neo-card bg-emerald-50 p-5 text-sm font-bold text-emerald-950">
            {t('missions.allPeriodClaimed', undefined, locale)}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {activeRegularMissions.map((item) => {
              const rewardAtom =
                item.mission.reward_atomic_number !== null
                  ? ATOM_BY_Z.get(item.mission.reward_atomic_number)
                  : null;
              const missionText = getMissionText(item.mission, locale);
              const pct = Math.min(100, (item.progress / Math.max(1, item.target)) * 100);
              return (
                <article
                  key={item.mission.id}
                  className={`neo-card flex min-w-0 flex-col justify-between gap-3 p-3.5 sm:p-4 ${
                    item.isClaimable ? 'bg-emerald-50' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded border border-zinc-900 bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-bold">
                          P{item.mission.required_period}
                        </span>
                        {rewardAtom && (
                          <span className="rounded border border-zinc-900 bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold">
                            {t(
                              'missions.unlocksAtom',
                              { symbol: rewardAtom.symbol, name: getAtomName(rewardAtom, locale) },
                              locale
                            )}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 break-words font-display text-base font-bold text-zinc-900">
                        {missionText.title}
                      </h3>
                      <p className="mt-0.5 break-words text-xs text-zinc-700">{missionText.description}</p>
                    </div>

                    {rewardAtom && (
                      <div
                        style={{ backgroundColor: rewardAtom.cpk_color }}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 font-display text-sm font-bold shadow-[2px_2px_0px_#18181b]"
                      >
                        <span className="rounded bg-white/85 px-1 text-zinc-900">
                          {rewardAtom.symbol}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2.5 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between min-[420px]:gap-3">
                    <div className="w-full min-w-0 min-[420px]:flex-1">
                      <div className="h-2.5 w-full overflow-hidden rounded-full border-2 border-zinc-900 bg-zinc-100">
                        <div
                          className={`h-full w-full origin-left motion-safe:transition-transform motion-safe:duration-200 ${
                            item.isClaimable ? 'bg-emerald-500' : 'bg-blue-600'
                          }`}
                          style={{ transform: `scaleX(${pct / 100})` }}
                        />
                      </div>
                      <span className="mt-1 block font-mono text-[11px] font-bold text-zinc-600">
                        {Math.min(item.progress, item.target)} / {item.target}
                      </span>
                    </div>

                    {item.isClaimable ? (
                      <NeoButton
                        variant="emerald"
                        size="sm"
                        onClick={() => claimMission(item.mission.id)}
                        className="touch-target w-full shrink-0 min-[420px]:w-auto"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('missions.claim', undefined, locale)} (+{item.mission.reward_na} Nₐ)
                      </NeoButton>
                    ) : (
                      <span className="self-start rounded-md border border-zinc-900 bg-amber-100 px-2 py-1 font-mono text-xs font-bold min-[420px]:self-auto">
                        +{item.mission.reward_na} Nₐ
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Missions déjà réclamées (repliable) */}
      {showClaimed && claimedList.length > 0 && (
        <section aria-labelledby="claimed-missions-heading" className="space-y-2">
          <h2 id="claimed-missions-heading" className="font-display text-base font-bold text-zinc-700">
            {t('missions.claimedHeading', { count: claimedList.length }, locale)}
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {claimedList.map((item) => {
              const rewardAtom = item.mission.reward_atomic_number
                ? ATOM_BY_Z.get(item.mission.reward_atomic_number)
                : null;
              return (
                <div
                  key={item.mission.id}
                  className="flex min-w-0 items-center gap-2 rounded-xl border-2 border-zinc-900 bg-zinc-50 px-3 py-2 text-xs"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate font-bold text-zinc-800">
                    {getMissionText(item.mission, locale).title}
                  </span>
                  {rewardAtom && (
                    <span className="ml-auto shrink-0 rounded border border-zinc-900 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold">
                      {rewardAtom.symbol}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <hr className="pencil-divider" />

      {/* 7 Badges des Gaz Nobles */}
      <section aria-labelledby="noble-badges-heading" className="space-y-3">
        <h2 id="noble-badges-heading" className="font-display text-lg font-bold text-zinc-900">
          {t('missions.nobleBadgesTitle', undefined, locale)}
        </h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-7">
          {nobleBadges.map((badge, idx) => {
            const period = idx + 1;
            const z = NOBLE_GAS_BY_PERIOD[period];
            const atom = ATOM_BY_Z.get(z)!;
            const earned = unlockedSet.has(z) || unlockedAchievements.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`flex min-w-0 flex-col items-center rounded-xl border-2 border-zinc-900 p-2.5 text-center sm:p-3 ${
                  earned
                    ? 'bg-gradient-to-b from-amber-100 to-violet-100 shadow-[3px_3px_0px_#18181b]'
                    : 'bg-zinc-100 opacity-65'
                }`}
              >
                <div
                  style={{
                    backgroundColor: earned ? atom.cpk_color : '#d4d4d8',
                    color: earned ? getContrastTextColor(atom.cpk_color) : '#52525b',
                  }}
                  className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-zinc-900 font-display text-lg font-bold shadow-[2px_2px_0px_#18181b]"
                >
                  {earned ? atom.symbol : <Lock className="h-4 w-4 text-zinc-600" aria-hidden="true" />}
                </div>
                <span className="mt-2 max-w-full break-words font-display text-xs font-bold text-zinc-900">
                  {getAtomName(atom, locale)}
                </span>
                <span className="font-mono text-[10px] font-semibold text-zinc-600">
                  {t('nav.period', { n: period }, locale)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Succès d'avancement */}
      <section aria-labelledby="achievements-heading" className="space-y-3">
        <h2 id="achievements-heading" className="font-display text-lg font-bold text-zinc-900">
          {t(
            'missions.achievementsHeading',
            { unlocked: unlockedAchievements.length, total: ACHIEVEMENTS.length },
            locale
          )}
        </h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
          {standardAchievements.map((ach) => {
            const earned = unlockedAchievements.includes(ach.id);
            const achText = getAchievementText(ach, locale);
            const ev = evaluateAchievementProgress(ach, progressSnapshot, MOLECULES);
            const shownProgress = earned ? ev.target : Math.min(ev.progress, ev.target);
            const pct = Math.min(100, (shownProgress / Math.max(1, ev.target)) * 100);
            return (
              <div
                key={ach.id}
                className={`flex min-w-0 flex-col justify-between rounded-xl border-2 border-zinc-900 p-3 sm:p-3.5 ${
                  earned
                    ? 'bg-amber-50 shadow-[3px_3px_0px_#18181b]'
                    : 'bg-white/75 opacity-80'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    {earned ? (
                      <Trophy className="h-5 w-5 text-amber-600" aria-hidden="true" />
                    ) : (
                      <Award className="h-5 w-5 text-zinc-400" aria-hidden="true" />
                    )}
                    <span className="rounded border border-zinc-900 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold">
                      +{ach.reward_na} Nₐ
                    </span>
                  </div>
                  <h3 className="mt-2 break-words font-display text-sm font-bold text-zinc-900">
                    {achText.title}
                  </h3>
                  <p className="mt-0.5 break-words text-xs text-zinc-600">{achText.description}</p>
                </div>

                {ev.target > 1 && (
                  <div className="mt-3">
                    <div className="h-2 w-full overflow-hidden rounded-full border border-zinc-900 bg-zinc-100">
                      <div
                        className={`h-full w-full origin-left motion-safe:transition-transform motion-safe:duration-200 ${
                          earned ? 'bg-emerald-500' : 'bg-amber-400'
                        }`}
                        style={{ transform: `scaleX(${pct / 100})` }}
                      />
                    </div>
                    <span className="mt-1 block font-mono text-[10px] font-bold text-zinc-600">
                      {shownProgress} / {ev.target}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
