import { Calendar, CheckCircle2, Flame, FlaskConical, Lock } from 'lucide-react';
import { MOLECULES } from '../../data/molecules';
import {
  computeCurrentPeriod,
  computeDailyStreak,
  getDailyMoleculeForDate,
  getTodayIsoDate,
  DAILY_MOLECULE_REWARD_NA,
} from '../../engine/progression';
import { getMoleculeName, t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { ModalDialog } from '../ui/ModalDialog';
import { NeoButton } from '../ui/NeoButton';

export function DailyMoleculeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const unlockedAtoms = useGameStore((s) => s.unlockedAtoms);
  const completedDailyDates = useGameStore((s) => s.completedDailyDates);
  const setActiveView = useGameStore((s) => s.setActiveView);
  const locale = useGameStore((s) => s.locale);

  const currentPeriod = computeCurrentPeriod(new Set(unlockedAtoms));
  const unlocked = currentPeriod >= 3;
  const today = getTodayIsoDate();
  const dailyMol = getDailyMoleculeForDate(today, MOLECULES);
  const completedToday = completedDailyDates.includes(today);
  const dailyStreak = computeDailyStreak(completedDailyDates, today);

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={t('daily.title', undefined, locale)}
      subtitle={t('daily.edition', { date: today }, locale)}
      maxWidthClass="max-w-md"
    >
      {!unlocked ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border-2 border-zinc-900 bg-zinc-100 p-4 text-center sm:p-6">
          <Lock className="h-9 w-9 text-zinc-600" aria-hidden="true" />
          <p className="text-sm font-semibold text-zinc-800">{t('daily.locked', undefined, locale)}</p>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-zinc-900 bg-amber-100 px-3 py-2 text-xs font-bold sm:px-3.5 sm:py-2.5">
            <span className="inline-flex items-center gap-1.5">
              <Flame className="h-4 w-4 shrink-0 text-orange-600" aria-hidden="true" />
              {t('daily.streak', { count: dailyStreak }, locale)}
            </span>
            <span className="shrink-0 rounded-md border border-zinc-900 bg-emerald-300 px-2 py-0.5 font-mono">
              +{DAILY_MOLECULE_REWARD_NA} Nₐ
            </span>
          </div>

          <div className="rounded-xl border-2 border-zinc-900 bg-white p-3.5 text-center shadow-[3px_3px_0px_#18181b] sm:p-5">
            <Calendar className="mx-auto h-6 w-6 text-violet-600" aria-hidden="true" />
            <p className="mt-2 text-xs font-semibold text-zinc-600">
              {t('daily.instruction', undefined, locale)}
            </p>
            <p className="mt-2.5 font-display text-xl font-bold text-zinc-900 break-words sm:mt-3 sm:text-2xl">
              « {getMoleculeName(dailyMol, locale)} »
            </p>
            <p className="mt-1 text-xs italic text-zinc-500">
              {t('daily.hiddenHint', undefined, locale)}
            </p>
          </div>

          {completedToday ? (
            <div className="flex items-center gap-2 rounded-xl border-2 border-zinc-900 bg-emerald-100 p-3 text-xs font-bold text-emerald-950 sm:p-3.5 sm:text-sm">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{t('daily.completed', undefined, locale)}</span>
            </div>
          ) : (
            <div className="flex justify-stretch sm:justify-end">
              <NeoButton
                variant="primary"
                onClick={() => {
                  setActiveView('lab');
                  onClose();
                }}
                className="touch-target w-full sm:w-auto"
              >
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
                {t('daily.goToLab', undefined, locale)}
              </NeoButton>
            </div>
          )}
        </div>
      )}
    </ModalDialog>
  );
}
