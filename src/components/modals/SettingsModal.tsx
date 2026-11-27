import { useState } from 'react';
import { HardDrive, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { ModalDialog } from '../ui/ModalDialog';
import { NeoButton } from '../ui/NeoButton';

export function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const difficultyMode = useGameStore((s) => s.difficultyMode);
  const setDifficultyMode = useGameStore((s) => s.setDifficultyMode);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const resetAllProgress = useGameStore((s) => s.resetAllProgress);

  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <ModalDialog
      open={open}
      onClose={() => {
        setConfirmReset(false);
        onClose();
      }}
      title="Paramètres"
      subtitle="Difficulté, audio et sauvegarde locale"
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-5">
        {/* Mode de difficulté (modifiable à tout moment) */}
        <section aria-labelledby="settings-diff-heading" className="space-y-2">
          <h2 id="settings-diff-heading" className="font-display text-sm font-bold text-zinc-900">
            Mode de difficulté
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={difficultyMode === 'simplified'}
              onClick={() => setDifficultyMode('simplified')}
              className="neo-btn flex-col py-2.5 text-xs"
            >
              <span>Découverte (Simplifié)</span>
            </button>
            <button
              type="button"
              aria-pressed={difficultyMode === 'strict'}
              onClick={() => setDifficultyMode('strict')}
              className="neo-btn flex-col py-2.5 text-xs"
            >
              <span>Chimiste (Strict)</span>
            </button>
          </div>
        </section>

        <hr className="pencil-divider" />

        {/* Audio */}
        <section
          aria-labelledby="settings-audio-heading"
          className="flex items-center justify-between gap-3"
        >
          <div>
            <h2 id="settings-audio-heading" className="font-display text-sm font-bold text-zinc-900">
              Effets sonores (Web Audio)
            </h2>
            <p className="text-xs text-zinc-600">Bruitages synthétisés hors-ligne.</p>
          </div>
          <NeoButton size="sm" onClick={toggleMute} aria-pressed={muted}>
            {muted ? (
              <>
                <VolumeX className="h-4 w-4" aria-hidden="true" />
                Muet
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                Activé
              </>
            )}
          </NeoButton>
        </section>

        <hr className="pencil-divider" />

        {/* Sauvegarde locale */}
        <section aria-labelledby="settings-storage-heading" className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 id="settings-storage-heading" className="font-display text-sm font-bold text-zinc-900">
              Sauvegarde navigateur
            </h2>
            <span className="inline-flex items-center gap-1 rounded-md border border-zinc-900 bg-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-950">
              <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
              100 % Local
            </span>
          </div>
          <p className="rounded-xl border-2 border-zinc-900 bg-white p-3 text-xs text-zinc-700">
            Votre progression (atomes, molécules, missions, Nₐ et défis du jour) est enregistrée
            automatiquement dans le navigateur (<code className="font-mono">localStorage</code>),
            100 % hors-ligne et sans compte requis.
          </p>
        </section>

        <hr className="pencil-divider" />

        {/* Réinitialisation sécurisée */}
        <section
          aria-labelledby="settings-reset-heading"
          className="flex flex-wrap items-center justify-between gap-2"
        >
          <div>
            <h2 id="settings-reset-heading" className="font-display text-sm font-bold text-rose-800">
              Réinitialiser la partie locale
            </h2>
            <p className="text-xs text-zinc-600">Repart uniquement avec l’Hydrogène (H).</p>
          </div>
          {!confirmReset ? (
            <NeoButton variant="rose" size="sm" onClick={() => setConfirmReset(true)}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Réinitialiser
            </NeoButton>
          ) : (
            <div className="flex items-center gap-2">
              <NeoButton size="sm" onClick={() => setConfirmReset(false)}>
                Annuler
              </NeoButton>
              <NeoButton
                variant="rose"
                size="sm"
                onClick={() => {
                  resetAllProgress();
                  setConfirmReset(false);
                  onClose();
                }}
              >
                Confirmer l’effacement
              </NeoButton>
            </div>
          )}
        </section>
      </div>
    </ModalDialog>
  );
}
