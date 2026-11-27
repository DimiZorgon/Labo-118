import { useEffect, useMemo, useState } from 'react';
import {
  Atom,
  BookOpen,
  Calendar,
  FlaskConical,
  Gift,
  Grid3x3,
  Settings,
  Trophy,
} from 'lucide-react';
import { MISSIONS } from '../../data/missions';
import { MOLECULES } from '../../data/molecules';
import {
  calculatePassiveNaAvailable,
  computeCurrentPeriod,
  evaluateMissionProgress,
  getTodayIsoDate,
} from '../../engine/progression';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import type { ActiveView } from '../../types/chemistry';

interface TopBarProps {
  onOpenSettings: () => void;
  onOpenDaily: () => void;
}

export function TopBar({ onOpenSettings, onOpenDaily }: TopBarProps) {
  const activeView = useGameStore((s) => s.activeView);
  const setActiveView = useGameStore((s) => s.setActiveView);
  const locale = useGameStore((s) => s.locale);
  const unlockedAtoms = useGameStore((s) => s.unlockedAtoms);
  const discoveredMolecules = useGameStore((s) => s.discoveredMolecules);
  const claimedMissions = useGameStore((s) => s.claimedMissions);
  const completedDailyDates = useGameStore((s) => s.completedDailyDates);
  const naBalance = useGameStore((s) => s.naBalance);
  const lastPassiveClaimAt = useGameStore((s) => s.lastPassiveClaimAt);
  const claimPassiveNa = useGameStore((s) => s.claimPassiveNa);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const currentPeriod = useMemo(
    () => computeCurrentPeriod(new Set(unlockedAtoms)),
    [unlockedAtoms]
  );

  const claimableMissionsCount = useMemo(() => {
    const unlockedSet = new Set(unlockedAtoms);
    const discSet = new Set(Object.keys(discoveredMolecules));
    let count = 0;
    for (const m of MISSIONS) {
      if (claimedMissions.includes(m.id)) continue;
      if (m.required_period > currentPeriod) continue;
      const res = evaluateMissionProgress(
        m,
        {
          unlockedAtoms: unlockedSet,
          discoveredMolecules: discSet,
          currentPeriod,
          dailyCompletionsCount: completedDailyDates.length,
        },
        MOLECULES
      );
      if (res.isComplete) count++;
    }
    return count;
  }, [
    unlockedAtoms,
    discoveredMolecules,
    claimedMissions,
    currentPeriod,
    completedDailyDates,
  ]);

  const passiveAvailable = calculatePassiveNaAvailable(lastPassiveClaimAt, now);
  const dailyUnlocked = currentPeriod >= 3;
  const dailyDoneToday = completedDailyDates.includes(getTodayIsoDate());

  const navItems: { id: ActiveView; label: string; icon: typeof FlaskConical; badge?: number }[] = [
    { id: 'lab', label: t('nav.lab', undefined, locale), icon: FlaskConical },
    { id: 'periodic', label: t('nav.periodic', undefined, locale), icon: Grid3x3 },
    { id: 'codex', label: t('nav.codex', undefined, locale), icon: BookOpen },
    { id: 'missions', label: t('nav.missions', undefined, locale), icon: Trophy, badge: claimableMissionsCount },
  ];

  return (
    <header className="z-20 border-b-2 border-zinc-900 bg-white/95 px-3 py-2 shadow-[0_2px_0px_#18181b]">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2">
        {/* Identité + progression globale */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveView('lab')}
            className="flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-amber-300 px-2.5 py-1 shadow-[2px_2px_0px_#18181b]"
          >
            <Atom className="h-5 w-5 text-zinc-900" aria-hidden="true" />
            <div className="text-left leading-none">
              <span className="block font-display text-sm font-bold text-zinc-900">
                {t('app.title')}
              </span>
              <span className="hidden text-[10px] font-semibold text-zinc-800 sm:block">
                {t('app.subtitle')}
              </span>
            </div>
          </button>

          <div className="hidden items-center gap-1.5 text-xs font-bold md:flex">
            <span className="rounded-lg border-2 border-zinc-900 bg-blue-100 px-2 py-1 font-mono">
              {unlockedAtoms.length}/118{' '}
              <span className="hidden font-sans font-semibold xl:inline">
                {t('nav.atomsUnit', undefined, locale)}
              </span>
            </span>
            <span className="rounded-lg border-2 border-zinc-900 bg-emerald-100 px-2 py-1 font-mono">
              {Object.keys(discoveredMolecules).length}/{MOLECULES.length}{' '}
              <span className="hidden font-sans font-semibold xl:inline">
                {t('nav.moleculesUnit', undefined, locale)}
              </span>
            </span>
            <span className="hidden rounded-lg border-2 border-zinc-900 bg-violet-100 px-2 py-1 font-mono lg:inline-flex">
              {t('nav.period', { n: currentPeriod }, locale)}
            </span>
          </div>
        </div>

        {/* Navigation principale */}
        <nav aria-label={t('nav.mainNavLabel', undefined, locale)} className="flex items-center gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveView(item.id)}
                className={`neo-btn relative px-2.5 py-1.5 text-xs ${
                  active ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-900'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{item.label}</span>
                {item.badge && item.badge > 0 ? (
                  <span
                    className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-zinc-900 bg-rose-500 px-1 font-mono text-[10px] font-extrabold text-white"
                    aria-label={t('nav.claimableMissionsAria', { count: item.badge }, locale)}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Solde Nₐ, recharge passive, Défi du jour & Paramètres */}
        <div className="flex items-center gap-1.5">
          {passiveAvailable > 0 && (
            <button
              type="button"
              onClick={() => claimPassiveNa()}
              title={t('nav.claimPassiveTitle', undefined, locale)}
              className="neo-btn bg-emerald-300 px-2 py-1 font-mono text-xs"
            >
              <Gift className="h-3.5 w-3.5" aria-hidden="true" />
              <span>+{passiveAvailable}</span>
            </button>
          )}

          <div
            className="inline-flex items-center gap-1 rounded-lg border-2 border-zinc-900 bg-amber-200 px-2.5 py-1.5 font-mono text-xs font-extrabold shadow-[2px_2px_0px_#18181b]"
            title={t('nav.naCurrencyTitle', undefined, locale)}
          >
            <span>{naBalance}</span>
            <span className="text-[11px]">Nₐ</span>
          </div>

          <button
            type="button"
            onClick={onOpenDaily}
            aria-label={t('nav.daily', undefined, locale)}
            title={
              dailyUnlocked
                ? dailyDoneToday
                  ? t('nav.dailyDoneTitle', undefined, locale)
                  : t('nav.dailyAvailableTitle', undefined, locale)
                : t('nav.dailyLockedTitle', undefined, locale)
            }
            className={`neo-btn relative px-2 py-1.5 text-xs ${
              !dailyUnlocked
                ? 'bg-zinc-100 text-zinc-500'
                : dailyDoneToday
                  ? 'bg-emerald-200 text-emerald-950'
                  : 'bg-violet-200 text-zinc-900'
            }`}
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span className="hidden md:inline">{t('nav.daily')}</span>
            {dailyUnlocked && !dailyDoneToday && (
              <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border border-zinc-900 bg-amber-400" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t('nav.settings')}
            title={t('nav.settings')}
            className="neo-btn px-2 py-1.5 text-xs"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
