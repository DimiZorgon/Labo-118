import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Crosshair,
  Eraser,
  Lightbulb,
  Link2,
  Lock,
  MoreHorizontal,
  MousePointerClick,
  Move,
  Sparkles,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { computeCurrentPeriod } from '../../engine/progression';
import { useViewport } from '../../hooks/useViewport';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { Toolbar } from '../ui/Toolbar';

interface LabToolbarProps {
  onOpenHints: () => void;
}

export function LabToolbar({ onOpenHints }: LabToolbarProps) {
  const activeTool = useGameStore((s) => s.activeTool);
  const setActiveTool = useGameStore((s) => s.setActiveTool);
  const nodes = useGameStore((s) => s.nodes);
  const history = useGameStore((s) => s.history);
  const charge = useGameStore((s) => s.charge);
  const muted = useGameStore((s) => s.muted);
  const locale = useGameStore((s) => s.locale);
  const unlockedAtoms = useGameStore((s) => s.unlockedAtoms);
  const linkSourceNodeId = useGameStore((s) => s.linkSourceNodeId);

  const fillHydrogens = useGameStore((s) => s.fillHydrogens);
  const undo = useGameStore((s) => s.undo);
  const clearWorkbench = useGameStore((s) => s.clearWorkbench);
  const triggerCameraRecenter = useGameStore((s) => s.triggerCameraRecenter);
  const setCharge = useGameStore((s) => s.setCharge);
  const resetCharge = useGameStore((s) => s.resetCharge);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const setLinkSourceNodeId = useGameStore((s) => s.setLinkSourceNodeId);

  const { isCompactLab, isShortLandscape, width } = useViewport();
  const [liveStatus, setLiveStatus] = useState('');
  const [moreOpen, setMoreOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);

  const currentPeriod = computeCurrentPeriod(new Set(unlockedAtoms));
  const ionsUnlocked = currentPeriod >= 3;

  const linkSourceSymbol = useMemo(
    () => nodes.find((n) => n.id === linkSourceNodeId)?.symbol ?? '',
    [nodes, linkSourceNodeId]
  );

  useEffect(() => {
    if (!isCompactLab && moreOpen) {
      setMoreOpen(false);
    }
  }, [isCompactLab, moreOpen]);

  useEffect(() => {
    if (!moreOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        moreBtnRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreOpen]);

  // Global keyboard shortcuts (Ctrl+Z undo, 1-4 tools, H fill H, R recenter)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
        setLiveStatus(t('lab.tools.undo', undefined, locale));
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '1') setActiveTool('place');
      else if (e.key === '2') setActiveTool('move');
      else if (e.key === '3') setActiveTool('link');
      else if (e.key === '4') setActiveTool('erase');
      else if (e.key.toLowerCase() === 'h' && nodes.length > 0) {
        const added = fillHydrogens();
        if (added > 0) setLiveStatus(`+${added} H`);
      } else if (e.key.toLowerCase() === 'r') {
        triggerCameraRecenter();
        setLiveStatus(t('lab.tools.recenter', undefined, locale));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, setActiveTool, fillHydrogens, triggerCameraRecenter, nodes.length, locale]);

  const canUndo = history.length > 0;
  const hasNodes = nodes.length > 0;
  const showCancelLink = activeTool === 'link' && linkSourceNodeId !== null;

  const renderIonControls = (compactLayout: boolean) => {
    if (!ionsUnlocked) {
      return (
        <button
          type="button"
          aria-disabled="true"
          aria-label={t('lab.tools.chargeLocked', undefined, locale)}
          title={t('lab.tools.chargeLocked', undefined, locale)}
          onClick={() => {}}
          className={`neo-btn bg-zinc-100 px-2.5 py-1 text-xs text-zinc-500 ${
            compactLayout ? 'w-full justify-center' : ''
          }`}
        >
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-mono">
            {compactLayout ? `e⁻ (${t('lab.tools.chargeLocked', undefined, locale)})` : 'e⁻ (P3)'}
          </span>
        </button>
      );
    }

    return (
      <>
        <button
          type="button"
          aria-disabled={charge >= 4}
          aria-label={t('lab.tools.removeElectron', undefined, locale)}
          title={t('lab.tools.removeElectron', undefined, locale)}
          onClick={() => {
            if (charge >= 4) return;
            setCharge(1);
          }}
          className="neo-btn bg-rose-100 px-2 py-1 text-xs text-rose-950"
        >
          <span className="font-mono font-extrabold">−e⁻</span>
          <span className="rounded border border-zinc-900 bg-white px-1 font-mono text-[10px] leading-tight">
            +
          </span>
        </button>

        <button
          type="button"
          aria-disabled={charge === 0}
          aria-label={t('lab.tools.resetCharge', undefined, locale)}
          title={t('lab.tools.resetCharge', undefined, locale)}
          onClick={() => {
            if (charge === 0) return;
            resetCharge();
            setLiveStatus(t('lab.tools.neutral', undefined, locale));
          }}
          className={`neo-btn min-w-[4.25rem] px-2 py-1 font-mono text-xs font-bold ${
            compactLayout ? 'flex-1' : ''
          } ${
            charge > 0
              ? 'bg-rose-200 text-rose-950'
              : charge < 0
                ? 'bg-sky-200 text-sky-950'
                : 'bg-amber-50 text-zinc-800'
          }`}
        >
          {charge === 0 ? (
            <span>{t('lab.tools.neutral', undefined, locale)}</span>
          ) : charge > 0 ? (
            <span>
              +{charge} <span className="text-[10px] opacity-75">(−{charge}e⁻)</span>
            </span>
          ) : (
            <span>
              {Math.abs(charge) === 1 ? '−' : `${Math.abs(charge)}−`}{' '}
              <span className="text-[10px] opacity-75">(+{Math.abs(charge)}e⁻)</span>
            </span>
          )}
        </button>

        <button
          type="button"
          aria-disabled={charge <= -4}
          aria-label={t('lab.tools.addElectron', undefined, locale)}
          title={t('lab.tools.addElectron', undefined, locale)}
          onClick={() => {
            if (charge <= -4) return;
            setCharge(-1);
          }}
          className="neo-btn bg-sky-100 px-2 py-1 text-xs text-sky-950"
        >
          <span className="font-mono font-extrabold">+e⁻</span>
          <span className="rounded border border-zinc-900 bg-white px-1 font-mono text-[10px] leading-tight">
            −
          </span>
        </button>
      </>
    );
  };

  if (isCompactLab) {
    const showTabletModeLabels = width >= 700 && !isShortLandscape;
    const isNarrowPhone = width < 360;
    const isMobileSwap = width < 640;

    return (
      <div
        ref={containerRef}
        className="pointer-events-auto relative flex max-w-full flex-col items-center gap-1.5"
      >
        {/* Bouton tactile d'annulation de liaison en cours */}
        {showCancelLink && !moreOpen && (
          <button
            type="button"
            onClick={() => setLinkSourceNodeId(null)}
            className="neo-btn bg-amber-200 px-3 py-1 text-xs text-zinc-900"
          >
            <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('lab.tools.cancelLinkShort', { symbol: linkSourceSymbol }, locale)}</span>
          </button>
        )}

        {/* Popover d'outils secondaires (+H, vider, recentrer, ions, indices, audio) */}
        {moreOpen && (
          <div
            role="dialog"
            aria-label={t('lab.tools.moreLabel', undefined, locale)}
            className="neo-card absolute bottom-full left-1/2 z-30 mb-2 flex w-[min(19.5rem,calc(100vw-1rem))] max-h-[60dvh] -translate-x-1/2 flex-col gap-2 overflow-y-auto bg-white p-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <button
                type="button"
                aria-disabled={!hasNodes}
                aria-label={t('lab.tools.fillH', undefined, locale)}
                title={t('lab.tools.fillH', undefined, locale)}
                onClick={() => {
                  if (!hasNodes) return;
                  const n = fillHydrogens();
                  setLiveStatus(n > 0 ? `${n} hydrogène(s) ajouté(s).` : 'Aucune valence à saturer.');
                }}
                className="neo-btn flex-1 bg-sky-100 px-2.5 py-1.5 text-xs"
              >
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-mono font-bold">+H</span>
              </button>

              {isMobileSwap ? (
                <button
                  type="button"
                  aria-pressed={activeTool === 'erase'}
                  aria-label={t('lab.tools.erase', undefined, locale)}
                  title={t('lab.tools.erase', undefined, locale)}
                  onClick={() => {
                    setActiveTool('erase');
                    setMoreOpen(false);
                  }}
                  className="neo-btn px-2.5 py-1.5 text-xs"
                >
                  <Eraser className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  aria-disabled={!hasNodes && charge === 0}
                  aria-label={t('lab.tools.trash', undefined, locale)}
                  title={t('lab.tools.trash', undefined, locale)}
                  onClick={() => {
                    if (!hasNodes && charge === 0) return;
                    clearWorkbench();
                    setLiveStatus('Plateau 3D vidé.');
                    setMoreOpen(false);
                  }}
                  className="neo-btn bg-rose-100 px-2.5 py-1.5 text-xs"
                >
                  <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                aria-label={t('lab.tools.recenter', undefined, locale)}
                title={t('lab.tools.recenter', undefined, locale)}
                onClick={() => {
                  triggerCameraRecenter();
                  setLiveStatus('Vue 3D recentrée.');
                  setMoreOpen(false);
                }}
                className="neo-btn px-2.5 py-1.5 text-xs"
              >
                <Crosshair className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  onOpenHints();
                }}
                aria-label={t('lab.tools.hints', undefined, locale)}
                title={t('lab.tools.hints', undefined, locale)}
                className="neo-btn bg-amber-300 px-2.5 py-1.5 text-xs"
              >
                <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-pressed={muted}
                aria-label={t('lab.tools.mute', undefined, locale)}
                title={t('lab.tools.mute', undefined, locale)}
                onClick={toggleMute}
                className="neo-btn px-2.5 py-1.5 text-xs"
              >
                {muted ? (
                  <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
              </button>
            </div>

            <div
              role="group"
              aria-label={t('lab.tools.chargeLabel', undefined, locale)}
              className="flex items-center gap-1.5"
            >
              {renderIonControls(true)}
            </div>
          </div>
        )}

        <div className="flex max-w-full items-center gap-1">
          <Toolbar
            label="Outils du laboratoire 3D"
            controlsId="lab-3d-viewport"
            className={`neo-card flex max-w-full flex-nowrap items-center justify-center bg-white/95 ${
              isNarrowPhone ? 'gap-0.5 px-1 py-1' : 'gap-1 px-1.5 py-1'
            }`}
          >
            <div
              role="group"
              aria-label="Outils d’édition"
              className={`flex items-center ${isNarrowPhone ? 'gap-0.5' : 'gap-1'}`}
            >
              <button
                type="button"
                aria-pressed={activeTool === 'place'}
                aria-label={t('lab.tools.place', undefined, locale)}
                title={t('lab.tools.place', undefined, locale)}
                onClick={() => setActiveTool('place')}
                className={`neo-btn shrink-0 text-xs ${isNarrowPhone ? 'px-1.5 py-1' : 'px-2 py-1'}`}
              >
                <MousePointerClick className="h-4 w-4 shrink-0" aria-hidden="true" />
                {showTabletModeLabels && <span>{t('lab.tools.place', undefined, locale)}</span>}
              </button>

              <button
                type="button"
                aria-pressed={activeTool === 'move'}
                aria-label={t('lab.tools.move', undefined, locale)}
                title={t('lab.tools.move', undefined, locale)}
                onClick={() => setActiveTool('move')}
                className={`neo-btn shrink-0 text-xs ${isNarrowPhone ? 'px-1.5 py-1' : 'px-2 py-1'}`}
              >
                <Move className="h-4 w-4 shrink-0" aria-hidden="true" />
                {showTabletModeLabels && <span>{t('lab.tools.move', undefined, locale)}</span>}
              </button>

              <button
                type="button"
                aria-pressed={activeTool === 'link'}
                aria-label={t('lab.tools.link', undefined, locale)}
                title={t('lab.tools.link', undefined, locale)}
                onClick={() => setActiveTool('link')}
                className={`neo-btn shrink-0 text-xs ${isNarrowPhone ? 'px-1.5 py-1' : 'px-2 py-1'}`}
              >
                <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {showTabletModeLabels && <span>{t('lab.tools.link', undefined, locale)}</span>}
              </button>

              {isMobileSwap ? (
                <button
                  type="button"
                  aria-disabled={!hasNodes && charge === 0}
                  aria-label={t('lab.tools.trash', undefined, locale)}
                  title={t('lab.tools.trash', undefined, locale)}
                  onClick={() => {
                    if (!hasNodes && charge === 0) return;
                    clearWorkbench();
                    setLiveStatus('Plateau 3D vidé.');
                  }}
                  className={`neo-btn shrink-0 bg-rose-100 text-xs ${isNarrowPhone ? 'px-1.5 py-1' : 'px-2 py-1'}`}
                >
                  <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {showTabletModeLabels && <span>{t('lab.tools.trash', undefined, locale)}</span>}
                </button>
              ) : (
                <button
                  type="button"
                  aria-pressed={activeTool === 'erase'}
                  aria-label={t('lab.tools.erase', undefined, locale)}
                  title={t('lab.tools.erase', undefined, locale)}
                  onClick={() => setActiveTool('erase')}
                  className={`neo-btn shrink-0 text-xs ${isNarrowPhone ? 'px-1.5 py-1' : 'px-2 py-1'}`}
                >
                  <Eraser className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {showTabletModeLabels && <span>{t('lab.tools.erase', undefined, locale)}</span>}
                </button>
              )}
            </div>

            {!isMobileSwap && (
              <button
                type="button"
                aria-disabled={!hasNodes && charge === 0}
                aria-label={t('lab.tools.trash', undefined, locale)}
                title={t('lab.tools.trash', undefined, locale)}
                onClick={() => {
                  if (!hasNodes && charge === 0) return;
                  clearWorkbench();
                  setLiveStatus('Plateau 3D vidé.');
                  setMoreOpen(false);
                }}
                className={`neo-btn shrink-0 bg-rose-100 text-xs ${
                  isNarrowPhone ? 'px-1.5 py-1' : 'px-2 py-1'
                }`}
              >
                <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              aria-disabled={!canUndo}
              aria-label={t('lab.tools.undo', undefined, locale)}
              title={t('lab.tools.undo', undefined, locale)}
              onClick={() => {
                if (!canUndo) return;
                undo();
                setLiveStatus('Dernière action annulée.');
              }}
              className={`neo-btn shrink-0 text-xs ${isNarrowPhone ? 'px-1.5 py-1' : 'px-2 py-1'}`}
            >
              <Undo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              ref={moreBtnRef}
              type="button"
              aria-expanded={moreOpen}
              aria-haspopup="dialog"
              aria-label={t('lab.tools.moreLabel', undefined, locale)}
              title={t('lab.tools.moreLabel', undefined, locale)}
              onClick={() => setMoreOpen((v) => !v)}
              className={`neo-btn relative shrink-0 text-xs ${
                isNarrowPhone ? 'px-1.5 py-1' : 'px-2 py-1'
              } ${moreOpen ? 'bg-zinc-900 text-white' : 'bg-amber-100 text-zinc-900'}`}
            >
              {moreOpen ? (
                <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <MoreHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              {charge !== 0 && !moreOpen && (
                <span className="absolute -top-1.5 -right-1 rounded-full border border-zinc-900 bg-rose-300 px-1 font-mono text-[9px] leading-tight font-extrabold text-zinc-900">
                  {charge > 0 ? `+${charge}` : charge}
                </span>
              )}
            </button>
          </Toolbar>
        </div>

        <p role="status" className="visually-hidden">
          {liveStatus}
        </p>
      </div>
    );
  }

  return (
    <div className="pointer-events-auto flex flex-col items-center gap-2">
      {showCancelLink && (
        <button
          type="button"
          onClick={() => setLinkSourceNodeId(null)}
          className="neo-btn bg-amber-200 px-3 py-1 text-xs text-zinc-900"
        >
          <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t('lab.tools.cancelLinkShort', { symbol: linkSourceSymbol }, locale)}</span>
        </button>
      )}

      <Toolbar
        label="Outils du laboratoire 3D"
        controlsId="lab-3d-viewport"
        className="neo-card flex flex-wrap items-center justify-center gap-1.5 bg-white/95 px-2.5 py-2"
      >
        {/* Groupe 1 : Modes d'interaction (mutuellement exclusifs via aria-pressed) */}
        <div role="group" aria-label="Outils d’édition" className="flex items-center gap-1.5">
          <button
            type="button"
            aria-pressed={activeTool === 'place'}
            onClick={() => setActiveTool('place')}
            title={t('lab.tools.place')}
            className="neo-btn px-2.5 py-1.5 text-xs"
          >
            <MousePointerClick className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t('lab.tools.place')}</span>
          </button>

          <button
            type="button"
            aria-pressed={activeTool === 'move'}
            onClick={() => setActiveTool('move')}
            title={t('lab.tools.move')}
            className="neo-btn px-2.5 py-1.5 text-xs"
          >
            <Move className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t('lab.tools.move')}</span>
          </button>

          <button
            type="button"
            aria-pressed={activeTool === 'link'}
            onClick={() => setActiveTool('link')}
            title={t('lab.tools.link')}
            className="neo-btn px-2.5 py-1.5 text-xs"
          >
            <Link2 className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t('lab.tools.link')}</span>
          </button>

          <button
            type="button"
            aria-pressed={activeTool === 'erase'}
            aria-label={t('lab.tools.erase', undefined, locale)}
            onClick={() => setActiveTool('erase')}
            title={t('lab.tools.erase', undefined, locale)}
            className="neo-btn hidden px-2.5 py-1.5 text-xs sm:inline-flex"
          >
            <Eraser className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t('lab.tools.erase', undefined, locale)}</span>
          </button>

          <button
            type="button"
            aria-disabled={!hasNodes && charge === 0}
            aria-label={t('lab.tools.trash', undefined, locale)}
            title={t('lab.tools.trash', undefined, locale)}
            onClick={() => {
              if (!hasNodes && charge === 0) return;
              clearWorkbench();
              setLiveStatus('Plateau 3D vidé.');
            }}
            className="neo-btn inline-flex bg-rose-100 px-2 py-1.5 text-xs sm:hidden"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <span role="separator" aria-orientation="vertical" />

        {/* Groupe 2 : Actions ponctuelles (PAS d'aria-pressed, aria-disabled plutôt que disabled) */}
        <div role="group" aria-label="Actions rapides" className="flex items-center gap-1.5">
          <button
            type="button"
            aria-disabled={!hasNodes}
            onClick={() => {
              if (!hasNodes) return;
              const n = fillHydrogens();
              setLiveStatus(n > 0 ? `${n} hydrogène(s) ajouté(s).` : 'Aucune valence à saturer.');
            }}
            title={t('lab.tools.fillH')}
            className="neo-btn bg-sky-100 px-2.5 py-1.5 text-xs"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span className="hidden md:inline">{t('lab.tools.fillH')}</span>
            <span className="font-mono text-[11px] md:hidden">+H</span>
          </button>

          <button
            type="button"
            aria-disabled={!canUndo}
            aria-label={t('lab.tools.undo')}
            title={t('lab.tools.undo')}
            onClick={() => {
              if (!canUndo) return;
              undo();
              setLiveStatus('Dernière action annulée.');
            }}
            className="neo-btn px-2 py-1.5 text-xs"
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-disabled={!hasNodes && charge === 0}
            aria-label={t('lab.tools.trash', undefined, locale)}
            title={t('lab.tools.trash', undefined, locale)}
            onClick={() => {
              if (!hasNodes && charge === 0) return;
              clearWorkbench();
              setLiveStatus('Plateau 3D vidé.');
            }}
            className="neo-btn hidden bg-rose-100 px-2 py-1.5 text-xs sm:inline-flex"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-pressed={activeTool === 'erase'}
            aria-label={t('lab.tools.erase', undefined, locale)}
            title={t('lab.tools.erase', undefined, locale)}
            onClick={() => setActiveTool('erase')}
            className="neo-btn inline-flex px-2.5 py-1.5 text-xs sm:hidden"
          >
            <Eraser className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label={t('lab.tools.recenter')}
            title={t('lab.tools.recenter')}
            onClick={() => {
              triggerCameraRecenter();
              setLiveStatus('Vue 3D recentrée.');
            }}
            className="neo-btn px-2 py-1.5 text-xs"
          >
            <Crosshair className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <span role="separator" aria-orientation="vertical" />

        {/* Groupe 3 : Électrons & Charge ionique (−e⁻ / +e⁻) débloqué en Période 3 */}
        <div
          role="group"
          aria-label={t('lab.tools.chargeLabel')}
          className="flex items-center gap-1"
        >
          {renderIonControls(false)}
        </div>

        <span role="separator" aria-orientation="vertical" />

        {/* Groupe 4 : Ampoule Indices & Bouton Muet */}
        <div role="group" aria-label="Aide et audio" className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenHints}
            aria-label={t('lab.tools.hints')}
            title={t('lab.tools.hints')}
            className="neo-btn bg-amber-300 px-2.5 py-1.5 text-xs"
          >
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t('lab.tools.hints')}</span>
          </button>

          <button
            type="button"
            aria-pressed={muted}
            aria-label={t('lab.tools.mute')}
            title={t('lab.tools.mute')}
            onClick={toggleMute}
            className="neo-btn px-2 py-1.5 text-xs"
          >
            {muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </Toolbar>

      {/* Région live hors toolbar pour annoncer les actions ponctuelles aux lecteurs d'écran */}
      <p role="status" className="visually-hidden">
        {liveStatus}
      </p>
    </div>
  );
}
