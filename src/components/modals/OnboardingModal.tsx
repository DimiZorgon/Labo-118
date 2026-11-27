import { useState } from 'react';
import { Atom, FlaskConical, ShieldCheck, Sparkles } from 'lucide-react';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import type { DifficultyMode } from '../../types/chemistry';
import { ModalDialog } from '../ui/ModalDialog';
import { NeoButton } from '../ui/NeoButton';

export function OnboardingModal() {
  const hasChosenDifficulty = useGameStore((s) => s.hasChosenDifficulty);
  const chooseDifficulty = useGameStore((s) => s.chooseDifficulty);
  const [selected, setSelected] = useState<DifficultyMode>('simplified');

  return (
    <ModalDialog
      open={!hasChosenDifficulty}
      onClose={() => chooseDifficulty(selected)}
      dismissible={false}
      title={`${t('app.title')} — ${t('app.subtitle')}`}
      subtitle={t('app.tagline')}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-xl border-2 border-zinc-900 bg-white p-3.5 text-sm">
          <Atom className="mt-0.5 h-6 w-6 shrink-0 text-blue-600" aria-hidden="true" />
          <p className="text-zinc-800">
            Vous démarrez avec un seul élément : l’<strong>Hydrogène (H)</strong>. Assemblez des
            atomes en 3D, débloquez les <strong>7 badges des gaz nobles</strong> et complétez les{' '}
            <strong>118 cases du tableau périodique</strong> !
          </p>
        </div>

        <div>
          <h2 className="font-display text-base font-bold text-zinc-900">
            {t('difficulty.title')}
          </h2>
          <p className="text-xs text-zinc-600">{t('difficulty.subtitle')}</p>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={selected === 'simplified'}
              onClick={() => setSelected('simplified')}
              className={`rounded-xl border-2 border-zinc-900 p-4 text-left transition-all ${
                selected === 'simplified'
                  ? 'bg-emerald-100 shadow-[4px_4px_0px_#18181b] -translate-y-0.5'
                  : 'bg-white shadow-[2px_2px_0px_#18181b]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Sparkles className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                <span className="rounded-md border border-zinc-900 bg-emerald-300 px-2 py-0.5 text-[10px] font-bold">
                  {t('difficulty.simplified.badge')}
                </span>
              </div>
              <p className="mt-2 font-display text-base font-bold text-zinc-900">
                {t('difficulty.simplified.name')}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-700">
                {t('difficulty.simplified.desc')}
              </p>
            </button>

            <button
              type="button"
              aria-pressed={selected === 'strict'}
              onClick={() => setSelected('strict')}
              className={`rounded-xl border-2 border-zinc-900 p-4 text-left transition-all ${
                selected === 'strict'
                  ? 'bg-amber-100 shadow-[4px_4px_0px_#18181b] -translate-y-0.5'
                  : 'bg-white shadow-[2px_2px_0px_#18181b]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <ShieldCheck className="h-5 w-5 text-amber-700" aria-hidden="true" />
                <span className="rounded-md border border-zinc-900 bg-amber-300 px-2 py-0.5 text-[10px] font-bold">
                  {t('difficulty.strict.badge')}
                </span>
              </div>
              <p className="mt-2 font-display text-base font-bold text-zinc-900">
                {t('difficulty.strict.name')}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-700">
                {t('difficulty.strict.desc')}
              </p>
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <NeoButton
            variant="primary"
            size="lg"
            autoFocus
            onClick={() => chooseDifficulty(selected)}
          >
            <FlaskConical className="h-4 w-4" aria-hidden="true" />
            {t('difficulty.start')}
          </NeoButton>
        </div>
      </div>
    </ModalDialog>
  );
}
