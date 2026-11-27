import { useEffect, useState } from 'react';
import {
  Crosshair,
  Eraser,
  Lightbulb,
  Link2,
  Lock,
  MousePointerClick,
  Move,
  Sparkles,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { computeCurrentPeriod } from '../../engine/progression';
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

  const fillHydrogens = useGameStore((s) => s.fillHydrogens);
  const undo = useGameStore((s) => s.undo);
  const clearWorkbench = useGameStore((s) => s.clearWorkbench);
  const triggerCameraRecenter = useGameStore((s) => s.triggerCameraRecenter);
  const setCharge = useGameStore((s) => s.setCharge);
  const resetCharge = useGameStore((s) => s.resetCharge);
  const toggleMute = useGameStore((s) => s.toggleMute);

  const [liveStatus, setLiveStatus] = useState('');

  const currentPeriod = computeCurrentPeriod(new Set(unlockedAtoms));
  const ionsUnlocked = currentPeriod >= 3;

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

  return (
    <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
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
            onClick={() => setActiveTool('erase')}
            title={t('lab.tools.erase')}
            className="neo-btn px-2.5 py-1.5 text-xs"
          >
            <Eraser className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t('lab.tools.erase')}</span>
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
            aria-label={t('lab.tools.trash')}
            title={t('lab.tools.trash')}
            onClick={() => {
              if (!hasNodes && charge === 0) return;
              clearWorkbench();
              setLiveStatus('Plateau 3D vidé.');
            }}
            className="neo-btn bg-rose-100 px-2 py-1.5 text-xs"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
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
          {!ionsUnlocked ? (
            <button
              type="button"
              aria-disabled="true"
              aria-label={t('lab.tools.chargeLocked', undefined, locale)}
              title={t('lab.tools.chargeLocked', undefined, locale)}
              onClick={() => {}}
              className="neo-btn bg-zinc-100 px-2.5 py-1 text-xs text-zinc-500"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-mono">e⁻ (P3)</span>
            </button>
          ) : (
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
          )}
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
