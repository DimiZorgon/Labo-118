import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Atom,
  BrainCircuit,
  BookOpen,
  Calendar,
  ChevronDown,
  FlaskConical,
  Gift,
  Grid3x3,
  Menu,
  Settings,
  Trophy,
  X,
} from 'lucide-react';
import { MISSIONS } from '../../data/missions';
import { MOLECULES } from '../../data/molecules';
import {
  calculatePassiveNaAvailable,
  computeCurrentPeriod,
  evaluateMissionProgress,
  getTodayIsoDate,
} from '../../engine/progression';
import { useViewport } from '../../hooks/useViewport';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import type { ActiveView } from '../../types/chemistry';

interface TopBarProps {
  onOpenSettings: () => void;
  onOpenDaily: () => void;
  onOpenQuiz: () => void;
}

type OpenMenu = 'none' | 'progress' | 'utility';

export function TopBar({ onOpenSettings, onOpenDaily, onOpenQuiz }: TopBarProps) {
  const activeView = useGameStore((s) => s.activeView);
  const setActiveView = useGameStore((s) => s.setActiveView);
  const locale = useGameStore((s) => s.locale);
  const unlockedAtoms = useGameStore((s) => s.unlockedAtoms);
  const discoveredMolecules = useGameStore((s) => s.discoveredMolecules);
  const claimedMissions = useGameStore((s) => s.claimedMissions);
  const completedDailyDates = useGameStore((s) => s.completedDailyDates);
  const completedQuizDates = useGameStore((s) => s.completedQuizDates);
  const quizCompletionsCount = useGameStore((s) => s.quizCompletionsCount);
  const naBalance = useGameStore((s) => s.naBalance);
  const lastPassiveClaimAt = useGameStore((s) => s.lastPassiveClaimAt);
  const claimPassiveNa = useGameStore((s) => s.claimPassiveNa);

  const viewport = useViewport();
  const [openMenu, setOpenMenu] = useState<OpenMenu>('none');
  const headerRef = useRef<HTMLElement>(null);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setOpenMenu('none');
  }, [activeView, viewport.isDesktop]);

  useEffect(() => {
    if (openMenu === 'none') return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setOpenMenu('none');
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu('none');
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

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
          quizCompletionsCount: Math.max(quizCompletionsCount, completedQuizDates.length),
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
    quizCompletionsCount,
    completedQuizDates,
  ]);

  const discoveredCount = Object.keys(discoveredMolecules).length;
  const passiveAvailable = calculatePassiveNaAvailable(lastPassiveClaimAt, now);
  const dailyUnlocked = currentPeriod >= 3;
  const dailyDoneToday = completedDailyDates.includes(getTodayIsoDate());

  const navItems: { id: ActiveView; label: string; icon: typeof FlaskConical; badge?: number }[] = [
    { id: 'lab', label: t('nav.lab', undefined, locale), icon: FlaskConical },
    { id: 'periodic', label: t('nav.periodic', undefined, locale), icon: Grid3x3 },
    { id: 'codex', label: t('nav.codex', undefined, locale), icon: BookOpen },
    { id: 'missions', label: t('nav.missions', undefined, locale), icon: Trophy, badge: claimableMissionsCount },
  ];

  const dailyTitle = dailyUnlocked
    ? dailyDoneToday
      ? t('nav.dailyDoneTitle', undefined, locale)
      : t('nav.dailyAvailableTitle', undefined, locale)
    : t('nav.dailyLockedTitle', undefined, locale);

  const progressLabel = locale === 'fr' ? 'Progression du laboratoire' : 'Lab progress';
  const utilityMenuLabel =
    locale === 'fr' ? 'Menu, progression et paramètres' : 'Menu, progress and settings';

  const isConsolidatedPhone = viewport.width < 560 && !viewport.isShortLandscape;
  const showCompactProgressTrigger =
    !viewport.isDesktop && (!isConsolidatedPhone || viewport.width >= 400);
  const showNavLabels = viewport.isDesktop || (viewport.isTablet && !viewport.isShortLandscape);
  const showSeparateDailySettings = viewport.isDesktop || viewport.isTablet || viewport.width >= 560;
  const showSeparatePassive =
    passiveAvailable > 0 && (viewport.isDesktop || viewport.isTablet || viewport.width >= 560);

  const handleOpenDaily = () => {
    setOpenMenu('none');
    onOpenDaily();
  };

  const handleOpenSettings = () => {
    setOpenMenu('none');
    onOpenSettings();
  };

  const handleOpenQuiz = () => {
    setOpenMenu('none');
    onOpenQuiz();
  };

  const headerPaddingClass = viewport.isDesktop
    ? 'px-3 py-2'
    : viewport.isTablet
      ? 'px-2.5 py-1.5'
      : 'px-1.5 py-1';

  const navGapClass =
    viewport.width < 375
      ? 'gap-0.5'
      : viewport.isDesktop
        ? 'gap-1 xl:gap-1.5'
        : 'gap-1';

  return (
    <header
      ref={headerRef}
      className={`relative z-20 border-b-2 border-zinc-900 bg-white/95 shadow-[0_2px_0px_#18181b] ${headerPaddingClass}`}
    >
      <div className="mx-auto flex max-w-[1600px] flex-nowrap items-center justify-between gap-1.5 lg:gap-1 xl:gap-2">
        {/* Identité + progression globale */}
        {(viewport.isDesktop || viewport.isTablet || viewport.isShortLandscape || showCompactProgressTrigger) && (
          <div className="flex shrink-0 items-center gap-1.5 xl:gap-2.5">
            {(viewport.isDesktop || viewport.isTablet || (viewport.isShortLandscape && viewport.width >= 640)) && (
              <button
                type="button"
                onClick={() => {
                  setOpenMenu('none');
                  setActiveView('lab');
                }}
                aria-label={t('app.title', undefined, locale)}
                title={t('app.title', undefined, locale)}
                className="touch-target touch-hover-lift flex shrink-0 items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-amber-300 px-2 py-1 shadow-[2px_2px_0px_#18181b] xl:gap-2 xl:px-2.5"
              >
                <Atom className="h-5 w-5 shrink-0 text-zinc-900" aria-hidden="true" />
                <div
                  className={
                    viewport.isDesktop
                      ? 'text-left leading-none'
                      : viewport.width >= 900 || (viewport.isShortLandscape && viewport.width >= 640)
                        ? 'text-left leading-none'
                        : 'hidden text-left leading-none'
                  }
                >
                  <span className="block font-display text-sm font-bold whitespace-nowrap text-zinc-900">
                    {t('app.title', undefined, locale)}
                  </span>
                  {viewport.isDesktop && (
                    <span className="hidden text-[10px] font-semibold whitespace-nowrap text-zinc-800 xl:block">
                      {t('app.subtitle', undefined, locale)}
                    </span>
                  )}
                </div>
              </button>
            )}

            {viewport.isDesktop ? (
              <div className="flex items-center gap-1 text-xs font-bold xl:gap-1.5">
                <span className="rounded-lg border-2 border-zinc-900 bg-blue-100 px-1.5 py-1 font-mono whitespace-nowrap xl:px-2">
                  {unlockedAtoms.length}/118{' '}
                  <span className="hidden font-sans font-semibold xl:inline">
                    {t('nav.atomsUnit', undefined, locale)}
                  </span>
                </span>
                <span className="rounded-lg border-2 border-zinc-900 bg-emerald-100 px-1.5 py-1 font-mono whitespace-nowrap xl:px-2">
                  {discoveredCount}/{MOLECULES.length}{' '}
                  <span className="hidden font-sans font-semibold xl:inline">
                    {t('nav.moleculesUnit', undefined, locale)}
                  </span>
                </span>
                <span
                  title={t('nav.period', { n: currentPeriod }, locale)}
                  className="inline-flex rounded-lg border-2 border-zinc-900 bg-violet-100 px-1.5 py-1 font-mono whitespace-nowrap xl:px-2"
                >
                  <span aria-hidden="true" className="xl:hidden">
                    P{currentPeriod}
                  </span>
                  <span className="sr-only xl:not-sr-only">
                    {t('nav.period', { n: currentPeriod }, locale)}
                  </span>
                </span>
              </div>
            ) : (
              showCompactProgressTrigger && (
                <button
                  type="button"
                  onClick={() =>
                    setOpenMenu((current) => (current === 'progress' ? 'none' : 'progress'))
                  }
                  aria-expanded={openMenu === 'progress'}
                  aria-haspopup="dialog"
                  aria-label={progressLabel}
                  title={progressLabel}
                  className="neo-btn shrink-0 bg-violet-100 px-2 py-1 font-mono text-xs whitespace-nowrap"
                >
                  {!viewport.isTablet && !(viewport.isShortLandscape && viewport.width >= 640) && (
                    <Atom className="h-4 w-4 shrink-0 text-zinc-900" aria-hidden="true" />
                  )}
                  <span>
                    {viewport.width >= 900
                      ? `${unlockedAtoms.length}/118 · P${currentPeriod}`
                      : `P${currentPeriod}`}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                      openMenu === 'progress' ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              )
            )}
          </div>
        )}

        {/* Navigation principale */}
        <nav
          aria-label={t('nav.mainNavLabel', undefined, locale)}
          className={`flex shrink-0 items-center ${navGapClass}`}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                title={item.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  setOpenMenu('none');
                  setActiveView(item.id);
                }}
                className={`neo-btn relative shrink-0 whitespace-nowrap text-xs ${
                  showNavLabels
                    ? 'px-2 py-1.5 xl:px-2.5'
                    : 'px-2 py-1'
                } ${active ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-900'}`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {showNavLabels && <span>{item.label}</span>}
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
        <div className="flex shrink-0 items-center gap-1 xl:gap-1.5">
          {showSeparatePassive && (
            <button
              type="button"
              onClick={() => claimPassiveNa()}
              title={t('nav.claimPassiveTitle', undefined, locale)}
              aria-label={`${t('nav.claimPassiveTitle', undefined, locale)} (+${passiveAvailable})`}
              className="neo-btn shrink-0 bg-emerald-300 px-1.5 py-1 font-mono text-xs whitespace-nowrap xl:px-2"
            >
              <Gift className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>+{passiveAvailable}</span>
            </button>
          )}

          {!showSeparatePassive && passiveAvailable > 0 ? (
            <button
              type="button"
              onClick={() => claimPassiveNa()}
              title={`${t('nav.claimPassiveTitle', undefined, locale)} (+${passiveAvailable})`}
              aria-label={`${naBalance} Nₐ — ${t('nav.claimPassiveTitle', undefined, locale)} (+${passiveAvailable})`}
              className="neo-btn relative shrink-0 bg-emerald-300 px-1.5 py-1 font-mono text-[11px] font-extrabold whitespace-nowrap"
            >
              <span>{naBalance}</span>
              <span className="text-[10px]">Nₐ</span>
              <span className="absolute -top-2 -right-1.5 rounded-full border-2 border-zinc-900 bg-amber-300 px-1 font-mono text-[9px] leading-tight font-extrabold text-zinc-900">
                +{passiveAvailable}
              </span>
            </button>
          ) : (
            <div
              className={`inline-flex shrink-0 items-center gap-1 rounded-lg border-2 border-zinc-900 bg-amber-200 font-mono font-extrabold whitespace-nowrap shadow-[2px_2px_0px_#18181b] ${
                viewport.width < 400 ? 'px-1.5 py-1 text-[11px]' : 'px-2 py-1.5 text-xs xl:px-2.5'
              }`}
              title={t('nav.naCurrencyTitle', undefined, locale)}
            >
              <span>{naBalance}</span>
              <span className="text-[11px]">Nₐ</span>
            </div>
          )}

          {showSeparateDailySettings ? (
            <>
              <button
                type="button"
                onClick={handleOpenDaily}
                aria-label={t('nav.daily', undefined, locale)}
                title={dailyTitle}
                className={`neo-btn relative shrink-0 px-2 py-1.5 text-xs whitespace-nowrap ${
                  !dailyUnlocked
                    ? 'bg-zinc-100 text-zinc-500'
                    : dailyDoneToday
                      ? 'bg-emerald-200 text-emerald-950'
                      : 'bg-violet-200 text-zinc-900'
                }`}
              >
                <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                {viewport.isDesktop && (
                  <span className="hidden xl:inline">{t('nav.daily', undefined, locale)}</span>
                )}
                {dailyUnlocked && !dailyDoneToday && (
                  <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border border-zinc-900 bg-amber-400" />
                )}
              </button>

              <button
                type="button"
                onClick={handleOpenQuiz}
                aria-label={t('quiz.title', undefined, locale)}
                title={t('quiz.title', undefined, locale)}
                className="neo-btn relative shrink-0 px-2 py-1.5 text-xs"
              >
                <BrainCircuit className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleOpenSettings}
                aria-label={t('nav.settings', undefined, locale)}
                title={t('nav.settings', undefined, locale)}
                className="neo-btn shrink-0 px-2 py-1.5 text-xs"
              >
                <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() =>
                setOpenMenu((current) => (current === 'utility' ? 'none' : 'utility'))
              }
              aria-expanded={openMenu === 'utility'}
              aria-haspopup="dialog"
              aria-label={utilityMenuLabel}
              title={utilityMenuLabel}
              className="neo-btn relative shrink-0 px-2 py-1 text-xs"
            >
              {openMenu === 'utility' ? (
                <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              {dailyUnlocked && !dailyDoneToday && openMenu !== 'utility' && (
                <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border border-zinc-900 bg-amber-400" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Popover Progression / Menu compact (mobile & tablette) */}
      {!viewport.isDesktop && openMenu !== 'none' && (
        <div
          role="dialog"
          aria-label={openMenu === 'utility' ? utilityMenuLabel : progressLabel}
          className={`neo-card absolute top-full z-50 mt-1.5 w-72 max-w-[calc(100vw-1rem)] p-3 ${
            openMenu === 'utility' ? 'right-2' : 'left-2'
          }`}
        >
          {openMenu === 'utility' && (
            <button
              type="button"
              onClick={() => {
                setOpenMenu('none');
                setActiveView('lab');
              }}
              className="neo-btn mb-2.5 w-full justify-start bg-amber-300 px-3 py-2 text-left"
            >
              <Atom className="h-5 w-5 shrink-0 text-zinc-900" aria-hidden="true" />
              <span className="min-w-0 leading-tight">
                <span className="block font-display text-sm font-bold text-zinc-900">
                  {t('app.title', undefined, locale)}
                </span>
                <span className="block text-[11px] font-semibold text-zinc-800">
                  {t('app.subtitle', undefined, locale)}
                </span>
              </span>
            </button>
          )}

          <div className="grid grid-cols-3 gap-1.5 text-center text-xs font-bold">
            <div className="rounded-lg border-2 border-zinc-900 bg-blue-100 px-1.5 py-1.5">
              <div className="font-mono text-xs font-extrabold">{unlockedAtoms.length}/118</div>
              <div className="text-[10px] font-semibold text-zinc-700">
                {t('nav.atomsUnit', undefined, locale)}
              </div>
            </div>
            <div className="rounded-lg border-2 border-zinc-900 bg-emerald-100 px-1.5 py-1.5">
              <div className="font-mono text-xs font-extrabold">
                {discoveredCount}/{MOLECULES.length}
              </div>
              <div className="text-[10px] font-semibold text-zinc-700">
                {t('nav.moleculesUnit', undefined, locale)}
              </div>
            </div>
            <div className="rounded-lg border-2 border-zinc-900 bg-violet-100 px-1.5 py-1.5">
              <div className="font-mono text-xs font-extrabold">P{currentPeriod}</div>
              <div className="text-[10px] font-semibold text-zinc-700">
                {t('nav.period', { n: currentPeriod }, locale)}
              </div>
            </div>
          </div>

          {openMenu === 'utility' && (
            <div className="mt-2.5 flex flex-col gap-2">
              {passiveAvailable > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    claimPassiveNa();
                    setOpenMenu('none');
                  }}
                  className="neo-btn w-full justify-between bg-emerald-300 px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-2">
                    <Gift className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t('nav.claimPassiveTitle', undefined, locale)}</span>
                  </span>
                  <span className="font-mono font-extrabold">+{passiveAvailable} Nₐ</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleOpenDaily}
                title={dailyTitle}
                className={`neo-btn w-full justify-between px-3 py-2 text-xs ${
                  !dailyUnlocked
                    ? 'bg-zinc-100 text-zinc-600'
                    : dailyDoneToday
                      ? 'bg-emerald-200 text-emerald-950'
                      : 'bg-violet-200 text-zinc-900'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('nav.daily', undefined, locale)}</span>
                </span>
                {dailyUnlocked && !dailyDoneToday && (
                  <span className="h-2.5 w-2.5 rounded-full border border-zinc-900 bg-amber-400" />
                )}
              </button>

              <button
                type="button"
                onClick={handleOpenQuiz}
                className="neo-btn w-full justify-start px-3 py-2 text-xs"
              >
                <BrainCircuit className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('quiz.title', undefined, locale)}</span>
              </button>

              <button
                type="button"
                onClick={handleOpenSettings}
                className="neo-btn w-full justify-start px-3 py-2 text-xs"
              >
                <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('nav.settings', undefined, locale)}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
