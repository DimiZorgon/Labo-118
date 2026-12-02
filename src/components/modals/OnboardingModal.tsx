import { useState } from 'react';
import { Atom, FlaskConical, ShieldCheck, Sparkles } from 'lucide-react';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import type { DifficultyMode } from '../../types/chemistry';
import { ModalDialog } from '../ui/ModalDialog';
import { NeoButton } from '../ui/NeoButton';

export function OnboardingModal({ onPrefetchLab }: { onPrefetchLab?: () => void } = {}) {
  const hasChosenDifficulty = useGameStore((s) => s.hasChosenDifficulty);
  const chooseDifficulty = useGameStore((s) => s.chooseDifficulty);
  const locale = useGameStore((s) => s.locale);
  const [selected, setSelected] = useState<DifficultyMode>('simplified');

  return (
    <ModalDialog
      open={!hasChosenDifficulty}
      onClose={() => chooseDifficulty(selected)}
      dismissible={false}
      title={`${t('app.title', undefined, locale)} — ${t('app.subtitle', undefined, locale)}`}
      subtitle={t('app.tagline', undefined, locale)}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-3.5 sm:space-y-5">
        <div className="flex items-start gap-2.5 rounded-xl border-2 border-zinc-900 bg-white p-3 text-xs sm:gap-3 sm:p-3.5 sm:text-sm">
          <Atom className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 sm:h-6 sm:w-6" aria-hidden="true" />
          <p className="min-w-0 break-words text-zinc-800">{t('difficulty.intro', undefined, locale)}</p>
        </div>

        <div>
          <h2 className="font-display text-base font-bold text-zinc-900">
            {t('difficulty.title', undefined, locale)}
          </h2>
          <p className="text-xs text-zinc-600">{t('difficulty.subtitle', undefined, locale)}</p>

          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:mt-3 sm:grid-cols-2 sm:gap-3">
            <button
              type="button"
              aria-pressed={selected === 'simplified'}
              onClick={() => setSelected('simplified')}
              className={`touch-target cursor-pointer rounded-xl border-2 border-zinc-900 p-3 text-left motion-safe:transition-[transform,box-shadow,background-color] motion-safe:duration-150 sm:p-4 ${
                selected === 'simplified'
                  ? 'bg-emerald-100 shadow-[4px_4px_0px_#18181b] -translate-y-0.5'
                  : 'bg-white shadow-[2px_2px_0px_#18181b]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Sparkles className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                <span className="rounded-md border border-zinc-900 bg-emerald-300 px-2 py-0.5 text-[10px] font-bold">
                  {t('difficulty.simplified.badge', undefined, locale)}
                </span>
              </div>
              <p className="mt-2 font-display text-base font-bold text-zinc-900">
                {t('difficulty.simplified.name', undefined, locale)}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-700">
                {t('difficulty.simplified.desc', undefined, locale)}
              </p>
            </button>

            <button
              type="button"
              aria-pressed={selected === 'strict'}
              onClick={() => setSelected('strict')}
              className={`touch-target cursor-pointer rounded-xl border-2 border-zinc-900 p-3 text-left motion-safe:transition-[transform,box-shadow,background-color] motion-safe:duration-150 sm:p-4 ${
                selected === 'strict'
                  ? 'bg-amber-100 shadow-[4px_4px_0px_#18181b] -translate-y-0.5'
                  : 'bg-white shadow-[2px_2px_0px_#18181b]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <ShieldCheck className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                <span className="rounded-md border border-zinc-900 bg-amber-300 px-2 py-0.5 text-[10px] font-bold">
                  {t('difficulty.strict.badge', undefined, locale)}
                </span>
              </div>
              <p className="mt-2 font-display text-base font-bold text-zinc-900">
                {t('difficulty.strict.name', undefined, locale)}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-700">
                {t('difficulty.strict.desc', undefined, locale)}
              </p>
            </button>
          </div>
        </div>

        <div className="flex justify-stretch sm:justify-end">
          <NeoButton
            variant="primary"
            size="lg"
            autoFocus
            onPointerEnter={onPrefetchLab}
            onFocus={onPrefetchLab}
            onClick={() => chooseDifficulty(selected)}
            className="touch-target w-full sm:w-auto"
          >
            <FlaskConical className="h-4 w-4" aria-hidden="true" />
            {t('difficulty.start', undefined, locale)}
          </NeoButton>
        </div>
      </div>
    </ModalDialog>
  );
}
