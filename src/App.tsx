import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { MISSIONS } from './data/missions';
import { MOLECULES, MOLECULE_BY_ID } from './data/molecules';
import { computeCurrentPeriod, evaluateMissionProgress } from './engine/progression';
import { isConnectedGraph } from './engine/chemistry';
import { useViewport } from './hooks/useViewport';
import { getMissionText, getMoleculeName, setLocale as setI18nLocale, t } from './i18n';
import {
  getRouteSeoConfig,
  normalizePathname,
  resolveRouteFromPathname,
  syncDocumentSeo,
} from './seo/metadata';
import { useGameStore } from './store/useGameStore';
import { FormattedFormula } from './utils/formatFormula';
import { AtomDock } from './components/lab3d/AtomDock';
import { LabToolbar } from './components/lab3d/LabToolbar';
import { OnboardingModal } from './components/modals/OnboardingModal';
import { TopBar } from './components/views/TopBar';

const importLabCanvas = () => import('./components/lab3d/LabCanvas');
const LabCanvas = lazy(() => importLabCanvas().then((m) => ({ default: m.LabCanvas })));
const PeriodicTableView = lazy(() =>
  import('./components/views/PeriodicTableView').then((m) => ({ default: m.PeriodicTableView }))
);
const CodexView = lazy(() =>
  import('./components/views/CodexView').then((m) => ({ default: m.CodexView }))
);
const MissionsView = lazy(() =>
  import('./components/views/MissionsView').then((m) => ({ default: m.MissionsView }))
);
const HintPopover = lazy(() =>
  import('./components/lab3d/HintPopover').then((m) => ({ default: m.HintPopover }))
);
const DailyMoleculeModal = lazy(() =>
  import('./components/modals/DailyMoleculeModal').then((m) => ({ default: m.DailyMoleculeModal }))
);
const DiscoveryModal = lazy(() =>
  import('./components/modals/DiscoveryModal').then((m) => ({ default: m.DiscoveryModal }))
);
const Quiz3DModal = lazy(() =>
  import('./components/modals/Quiz3DModal').then((m) => ({ default: m.Quiz3DModal }))
);
const SettingsModal = lazy(() =>
  import('./components/modals/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);

let labCanvasPrefetched = false;
function prefetchLabCanvas() {
  if (labCanvasPrefetched) return;
  labCanvasPrefetched = true;
  void importLabCanvas();
}

export function App() {
  const activeView = useGameStore((s) => s.activeView);
  const setActiveView = useGameStore((s) => s.setActiveView);
  const locale = useGameStore((s) => s.locale);
  const nodes = useGameStore((s) => s.nodes);
  const edges = useGameStore((s) => s.edges);
  const charge = useGameStore((s) => s.charge);
  const activeTool = useGameStore((s) => s.activeTool);
  const linkSourceNodeId = useGameStore((s) => s.linkSourceNodeId);
  const currentFormula = useGameStore((s) => s.currentFormula);
  const lastMatchedMoleculeId = useGameStore((s) => s.lastMatchedMoleculeId);
  const statusBanner = useGameStore((s) => s.statusBanner);
  const unlockedAtoms = useGameStore((s) => s.unlockedAtoms);
  const discoveredMolecules = useGameStore((s) => s.discoveredMolecules);
  const claimedMissions = useGameStore((s) => s.claimedMissions);
  const completedDailyDates = useGameStore((s) => s.completedDailyDates);
  const completedQuizDates = useGameStore((s) => s.completedQuizDates);
  const quizCompletionsCount = useGameStore((s) => s.quizCompletionsCount);
  const difficultyMode = useGameStore((s) => s.difficultyMode);
  const hasChosenDifficulty = useGameStore((s) => s.hasChosenDifficulty);
  const hasPendingDiscovery = useGameStore((s) => s.pendingDiscovery !== null);
  const toasts = useGameStore((s) => s.toasts);
  const dismissToast = useGameStore((s) => s.dismissToast);

  const { isCompactLab, isShortLandscape, width } = useViewport();

  const [draggingAtomZ, setDraggingAtomZ] = useState<number | null>(null);
  const [hintsOpen, setHintsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dailyOpen, setDailyOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [bannerExpanded, setBannerExpanded] = useState(false);

  // Réafficher la bannière dès qu'un nouvel état important ou outil change
  useEffect(() => {
    setBannerDismissed(false);
    setBannerExpanded(false);
  }, [statusBanner, activeTool, linkSourceNodeId]);

  const hasMountedSeoRef = useRef(false);

  // Synchronisation SEO (<title>, meta, canonical, hreflang, JSON-LD) + URL propre SPA
  useEffect(() => {
    syncDocumentSeo(activeView, locale);

    if (typeof window === 'undefined') return;
    if (!hasMountedSeoRef.current) {
      hasMountedSeoRef.current = true;
      return;
    }

    const currentRoute = resolveRouteFromPathname(window.location.pathname);
    if (!currentRoute) return;
    const targetRoute = getRouteSeoConfig(activeView, locale);
    if (normalizePathname(window.location.pathname) !== normalizePathname(targetRoute.path)) {
      window.history.pushState(null, '', targetRoute.path);
    }
  }, [activeView, locale]);

  // Navigation Précédent / Suivant du navigateur
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const matched = resolveRouteFromPathname(window.location.pathname);
      if (!matched) return;
      setI18nLocale(matched.locale);
      useGameStore.setState({
        activeView: matched.view,
        locale: matched.locale,
        linkSourceNodeId: null,
      });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const isDisconnected = useMemo(
    () => nodes.length > 1 && !isConnectedGraph(nodes, edges),
    [nodes, edges]
  );

  const matchedMolecule = lastMatchedMoleculeId
    ? MOLECULE_BY_ID.get(lastMatchedMoleculeId) ?? null
    : null;

  const firstClaimableMission = useMemo(() => {
    const unlockedSet = new Set(unlockedAtoms);
    const discSet = new Set(Object.keys(discoveredMolecules));
    const currentPeriod = computeCurrentPeriod(unlockedSet);
    const snap = {
      unlockedAtoms: unlockedSet,
      discoveredMolecules: discSet,
      currentPeriod,
      dailyCompletionsCount: completedDailyDates.length,
      quizCompletionsCount: Math.max(quizCompletionsCount, completedQuizDates.length),
    };
    return (
      MISSIONS.find(
        (m) =>
          !claimedMissions.includes(m.id) &&
          m.required_period <= currentPeriod &&
          evaluateMissionProgress(m, snap, MOLECULES).isComplete
      ) ?? null
    );
  }, [
    unlockedAtoms,
    discoveredMolecules,
    claimedMissions,
    completedDailyDates,
    quizCompletionsCount,
    completedQuizDates,
  ]);

  const linkSourceSymbol = useMemo(
    () => nodes.find((n) => n.id === linkSourceNodeId)?.symbol ?? '',
    [nodes, linkSourceNodeId]
  );

  const labBannerText = useMemo(() => {
    if (statusBanner) return statusBanner;
    if (activeTool === 'move') return t('lab.status.moveHint', undefined, locale);
    if (activeTool === 'link') {
      return linkSourceNodeId
        ? t('lab.status.linkSelectSecond', { symbol: linkSourceSymbol }, locale)
        : t('lab.status.linkSelectFirst', undefined, locale);
    }
    if (activeTool === 'erase') return t('lab.status.eraseHint', undefined, locale);
    if (nodes.length === 0) {
      return Object.keys(discoveredMolecules).length === 0
        ? t('lab.status.startHint', undefined, locale)
        : t('lab.status.empty', undefined, locale);
    }
    return null;
  }, [
    statusBanner,
    activeTool,
    linkSourceNodeId,
    linkSourceSymbol,
    nodes.length,
    discoveredMolecules,
    locale,
  ]);

  return (
    <div className="notebook-paper safe-area-shell flex h-dvh flex-col overflow-hidden text-zinc-900">
      <a
        href="#main-content"
        className="visually-hidden fixed top-2 left-2 z-50 rounded-lg border-2 border-zinc-900 bg-amber-300 px-3 py-1.5 text-xs font-bold shadow-[2px_2px_0px_#18181b]"
      >
        {t('app.skipToMain', undefined, locale)}
      </a>

      <TopBar
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenDaily={() => setDailyOpen(true)}
        onOpenQuiz={() => setQuizOpen(true)}
      />

      <main
        id="main-content"
        className={`relative min-h-0 flex-1 ${
          activeView === 'lab'
            ? isCompactLab
              ? 'flex flex-col overflow-hidden'
              : 'flex flex-row overflow-hidden'
            : 'overflow-y-auto'
        }`}
      >
        {activeView === 'lab' ? (
          <div
            className={
              isCompactLab
                ? `flex h-full w-full flex-col-reverse ${
                    isShortLandscape || width < 360
                      ? 'gap-1 p-1'
                      : 'gap-1.5 p-1.5 sm:gap-2 sm:p-2'
                  }`
                : 'flex h-full w-full flex-row gap-2.5 p-3'
            }
          >
            {/* Dock d'atomes débloqués */}
            <AtomDock onDragAtomChange={setDraggingAtomZ} />

            {/* Zone centrale 3D */}
            <section
              aria-label="Paillasse moléculaire 3D"
              className="neo-card relative min-h-0 flex-1 overflow-hidden bg-transparent"
            >
              <h1 className="visually-hidden">Laboratoire 3D — Labo 118</h1>

              {hasChosenDifficulty ? (
                <Suspense
                  fallback={
                    <div
                      aria-hidden="true"
                      className="flex h-full w-full items-center justify-center bg-transparent"
                    />
                  }
                >
                  <LabCanvas draggingAtomZ={draggingAtomZ} />
                </Suspense>
              ) : (
                <div
                  aria-hidden="true"
                  className="flex h-full w-full items-center justify-center bg-transparent"
                />
              )}

              {/* HUD Supérieur : Formule en direct, molécule reconnue & mode */}
              {isCompactLab ? (
                <div className="pointer-events-none absolute top-1.5 right-1.5 left-1.5 z-10 flex items-start justify-between gap-1.5 sm:top-2.5 sm:right-2.5 sm:left-2.5">
                  <div className="pointer-events-auto flex min-w-0 flex-1 flex-col items-start gap-1">
                    {currentFormula && (
                      <div className="neo-card-sm flex max-w-full flex-wrap items-center gap-1.5 bg-white/95 px-2 py-1">
                        <FormattedFormula
                          formula={currentFormula}
                          charge={charge}
                          className="text-sm font-extrabold text-zinc-900 sm:text-base"
                        />
                        {charge !== 0 && (
                          <span
                            className={`rounded border border-zinc-900 px-1 py-0.5 text-[10px] font-bold ${
                              charge > 0 ? 'bg-rose-200 text-rose-950' : 'bg-sky-200 text-sky-950'
                            }`}
                          >
                            {charge > 0
                              ? t('discovery.cation', undefined, locale)
                              : t('discovery.anion', undefined, locale)}
                          </span>
                        )}
                        {matchedMolecule ? (
                          <span className="max-w-[9.5rem] truncate rounded-md border border-zinc-900 bg-emerald-200 px-1.5 py-0.5 text-[11px] font-bold text-emerald-950 sm:max-w-[14rem]">
                            {getMoleculeName(matchedMolecule, locale)}
                          </span>
                        ) : isDisconnected ? (
                          <span className="max-w-[10.5rem] truncate rounded-md border border-zinc-900 bg-amber-200 px-1.5 py-0.5 text-[11px] font-bold text-zinc-900 sm:max-w-none">
                            {t('lab.status.disconnected', undefined, locale)}
                          </span>
                        ) : !isShortLandscape && width >= 375 ? (
                          <span className="text-[11px] font-semibold text-zinc-600">
                            {t('lab.status.freeAssembly', undefined, locale)}
                          </span>
                        ) : null}
                      </div>
                    )}

                    {labBannerText && !bannerDismissed && (
                      <div
                        role={statusBanner ? 'status' : undefined}
                        className={`neo-card-sm flex max-w-full items-center gap-1 px-2 py-0.5 text-[11px] font-bold ${
                          statusBanner
                            ? 'bg-amber-200 text-zinc-900'
                            : 'bg-white/90 text-zinc-700'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setBannerExpanded((v) => !v)}
                          aria-expanded={bannerExpanded}
                          className={`min-w-0 flex-1 text-left ${
                            bannerExpanded ? 'whitespace-normal' : 'truncate'
                          }`}
                        >
                          {labBannerText}
                        </button>
                        <button
                          type="button"
                          onClick={() => setBannerDismissed(true)}
                          aria-label={t('lab.status.dismissBanner', undefined, locale)}
                          title={t('lab.status.dismissBanner', undefined, locale)}
                          className="-mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded text-zinc-700 [@media(hover:hover)]:hover:bg-black/10"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div
                    className={`pointer-events-auto flex shrink-0 ${
                      isShortLandscape ? 'flex-row items-center gap-1' : 'flex-col items-end gap-1'
                    }`}
                  >
                    <span className="rounded-lg border-2 border-zinc-900 bg-white/90 px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap text-zinc-700 shadow-[2px_2px_0px_#18181b]">
                      {difficultyMode === 'strict'
                        ? t('difficulty.strict.short', undefined, locale)
                        : t('difficulty.simplified.short', undefined, locale)}
                    </span>

                    {firstClaimableMission && (
                      <button
                        type="button"
                        onClick={() => setActiveView('missions')}
                        aria-label={t(
                          'lab.status.missionReady',
                          { title: getMissionText(firstClaimableMission, locale).title },
                          locale
                        )}
                        className="neo-btn bg-emerald-300 px-2 py-1 text-[11px] whitespace-nowrap"
                      >
                        <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="max-w-[8.5rem] truncate">
                          {width < 420 || isShortLandscape
                            ? t('lab.status.missionReadyShort', undefined, locale)
                            : t(
                                'lab.status.missionReady',
                                { title: getMissionText(firstClaimableMission, locale).title },
                                locale
                              )}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="pointer-events-none absolute top-3 right-3 left-3 z-10 flex flex-wrap items-start justify-between gap-2">
                  <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                    {currentFormula && (
                      <div className="neo-card-sm flex items-center gap-2 bg-white/95 px-3 py-1.5">
                        <FormattedFormula
                          formula={currentFormula}
                          charge={charge}
                          className="text-base font-extrabold text-zinc-900"
                        />
                        {charge !== 0 && (
                          <span
                            className={`rounded border border-zinc-900 px-1.5 py-0.5 text-[10px] font-bold ${
                              charge > 0 ? 'bg-rose-200 text-rose-950' : 'bg-sky-200 text-sky-950'
                            }`}
                          >
                            {charge > 0
                              ? t('discovery.cation', undefined, locale)
                              : t('discovery.anion', undefined, locale)}
                          </span>
                        )}
                        {matchedMolecule ? (
                          <span className="rounded-md border border-zinc-900 bg-emerald-200 px-2 py-0.5 text-xs font-bold text-emerald-950">
                            {getMoleculeName(matchedMolecule, locale)}
                          </span>
                        ) : isDisconnected ? (
                          <span className="rounded-md border border-zinc-900 bg-amber-200 px-2 py-0.5 text-xs font-bold text-zinc-900">
                            {t('lab.status.disconnected', undefined, locale)}
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-zinc-600">
                            {t('lab.status.freeAssembly', undefined, locale)}
                          </span>
                        )}
                      </div>
                    )}

                    {labBannerText && (
                      <div
                        role={statusBanner ? 'status' : undefined}
                        className={`neo-card-sm px-3 py-1.5 text-xs font-bold ${
                          statusBanner
                            ? 'bg-amber-200 text-zinc-900'
                            : 'bg-white/90 text-zinc-700'
                        }`}
                      >
                        {labBannerText}
                      </div>
                    )}
                  </div>

                  <div className="pointer-events-auto flex flex-col items-end gap-1.5">
                    <span className="rounded-lg border-2 border-zinc-900 bg-white/90 px-2 py-0.5 text-[11px] font-bold text-zinc-700 shadow-[2px_2px_0px_#18181b]">
                      {difficultyMode === 'strict'
                        ? t('difficulty.strict.short', undefined, locale)
                        : t('difficulty.simplified.short', undefined, locale)}
                    </span>

                    {firstClaimableMission && (
                      <button
                        type="button"
                        onClick={() => setActiveView('missions')}
                        className="neo-btn bg-emerald-300 px-2.5 py-1 text-xs"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {t(
                            'lab.status.missionReady',
                            { title: getMissionText(firstClaimableMission, locale).title },
                            locale
                          )}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* HUD Inférieur : Barre d'outils rapide */}
              <div
                className={`pointer-events-none absolute z-10 flex justify-center ${
                  isCompactLab
                    ? 'right-1 bottom-1.5 left-1 sm:right-2 sm:bottom-2.5 sm:left-2'
                    : 'right-2 bottom-3 left-2'
                }`}
              >
                <LabToolbar onOpenHints={() => setHintsOpen(true)} />
              </div>

              {/* Aide discrète raccourcis desktop */}
              {!isCompactLab && (
                <p className="pointer-events-none absolute bottom-3 left-3 z-10 hidden rounded bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-zinc-600 xl:block">
                  {t('lab.status.shortcuts', undefined, locale)}
                </p>
              )}
            </section>
          </div>
        ) : activeView === 'periodic' ? (
          <Suspense fallback={<div className="min-h-[50dvh]" aria-hidden="true" />}>
            <PeriodicTableView />
          </Suspense>
        ) : activeView === 'codex' ? (
          <Suspense fallback={<div className="min-h-[50dvh]" aria-hidden="true" />}>
            <CodexView />
          </Suspense>
        ) : (
          <Suspense fallback={<div className="min-h-[50dvh]" aria-hidden="true" />}>
            <MissionsView />
          </Suspense>
        )}
      </main>

      {/* Modales natives <dialog> */}
      <OnboardingModal onPrefetchLab={prefetchLabCanvas} />
      {hasPendingDiscovery && (
        <Suspense fallback={null}>
          <DiscoveryModal />
        </Suspense>
      )}
      {hintsOpen && (
        <Suspense fallback={null}>
          <HintPopover open={hintsOpen} onClose={() => setHintsOpen(false)} />
        </Suspense>
      )}
      {settingsOpen && (
        <Suspense fallback={null}>
          <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
        </Suspense>
      )}
      {dailyOpen && (
        <Suspense fallback={null}>
          <DailyMoleculeModal open={dailyOpen} onClose={() => setDailyOpen(false)} />
        </Suspense>
      )}
      {quizOpen && (
        <Suspense fallback={null}>
          <Quiz3DModal open={quizOpen} onClose={() => setQuizOpen(false)} />
        </Suspense>
      )}

      {/* Pile de notifications discrètes (aria-live polite) */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed top-[calc(4rem+var(--safe-top))] right-[max(0.75rem,var(--safe-right))] left-[max(0.75rem,var(--safe-left))] z-40 flex flex-col gap-2 sm:left-auto sm:max-w-xs lg:top-auto lg:bottom-[max(1rem,var(--safe-bottom))]"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto neo-card-sm flex items-start justify-between gap-2 px-3.5 py-2.5 text-xs ${
              toast.tone === 'noble'
                ? 'bg-violet-200 text-zinc-900'
                : toast.tone === 'success'
                  ? 'bg-emerald-200 text-zinc-900'
                  : toast.tone === 'warning'
                    ? 'bg-amber-200 text-zinc-900'
                    : 'bg-white text-zinc-900'
            }`}
          >
            <div className="min-w-0">
              <p className="font-display font-bold">{toast.title}</p>
              {toast.body && <p className="mt-0.5 font-medium text-zinc-800">{toast.body}</p>}
            </div>
            <button
              type="button"
              aria-label={t('app.closeToast', undefined, locale)}
              onClick={() => dismissToast(toast.id)}
              className="touch-target -my-1.5 -mr-1.5 flex shrink-0 items-center justify-center rounded p-1 [@media(hover:hover)]:hover:bg-black/10"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
