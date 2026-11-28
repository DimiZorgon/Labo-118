import { useEffect, useState, type FormEvent } from 'react';
import { BrainCircuit, CheckCircle2, Sparkles } from 'lucide-react';
import { MOLECULE_BY_ID } from '../../data/molecules';
import {
  getQuizMoleculeForDate,
  getTodayIsoDate,
  QUIZ_3D_REWARD_NA,
} from '../../engine/progression';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { FormattedFormula } from '../../utils/formatFormula';
import { MoleculeMiniPreview } from '../lab3d/MoleculeMiniPreview';
import { ModalDialog } from '../ui/ModalDialog';
import { NeoButton } from '../ui/NeoButton';

export function Quiz3DModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const locale = useGameStore((s) => s.locale);
  const unlockedAtoms = useGameStore((s) => s.unlockedAtoms);
  const completedQuizDates = useGameStore((s) => s.completedQuizDates);
  const quizChallengeDate = useGameStore((s) => s.quizChallengeDate);
  const quizMoleculeId = useGameStore((s) => s.quizMoleculeId);
  const ensureQuizChallenge = useGameStore((s) => s.ensureQuizChallenge);
  const submitQuizAnswer = useGameStore((s) => s.submitQuizAnswer);
  const today = getTodayIsoDate();
  const molecule =
    (quizChallengeDate === today && quizMoleculeId
      ? MOLECULE_BY_ID.get(quizMoleculeId)
      : undefined) ??
    getQuizMoleculeForDate(today, new Set(unlockedAtoms));
  const completedToday = completedQuizDates.includes(today);
  const [answer, setAnswer] = useState('');
  const [isCorrect, setIsCorrect] = useState(false);
  const [isWrong, setIsWrong] = useState(false);

  useEffect(() => {
    if (!open) return;
    ensureQuizChallenge();
    setAnswer('');
    setIsCorrect(false);
    setIsWrong(false);
  }, [open, today, ensureQuizChallenge]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const correct = submitQuizAnswer(answer);
    setIsCorrect(correct);
    setIsWrong(!correct && !completedToday);
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={t('quiz.title', undefined, locale)}
      subtitle={t('quiz.edition', { date: today }, locale)}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-zinc-900 bg-sky-100 px-3.5 py-2.5 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5">
            <BrainCircuit className="h-4 w-4 text-sky-700" aria-hidden="true" />
            {t('quiz.instruction', undefined, locale)}
          </span>
          <span className="shrink-0 rounded-md border border-zinc-900 bg-emerald-300 px-2 py-0.5 font-mono">
            +{QUIZ_3D_REWARD_NA} Nₐ
          </span>
        </div>

        <MoleculeMiniPreview
          molecule={molecule}
          heightClass="h-60"
          accessibleLabel={t('quiz.previewLabel', undefined, locale)}
        />

        {completedToday || isCorrect ? (
          <div className="space-y-3 rounded-xl border-2 border-zinc-900 bg-emerald-100 p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-emerald-950">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              {t('quiz.correct', undefined, locale)}
            </p>
            <p className="font-display text-xl font-bold text-zinc-900">
              {locale === 'en' ? molecule.name_en : molecule.name_fr}
            </p>
            <p className="font-mono text-sm font-bold text-zinc-800">
              <FormattedFormula formula={molecule.formula} charge={molecule.charge} />
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <label htmlFor="quiz-answer" className="block text-sm font-bold text-zinc-900">
              {t('quiz.answerLabel', undefined, locale)}
            </label>
            <input
              id="quiz-answer"
              type="text"
              autoComplete="off"
              value={answer}
              onChange={(event) => {
                setAnswer(event.target.value);
                setIsWrong(false);
              }}
              placeholder={t('quiz.answerPlaceholder', undefined, locale)}
              className="w-full rounded-lg border-2 border-zinc-900 bg-white px-3 py-2 text-sm"
              required
            />
            {isWrong && (
              <p role="alert" className="text-sm font-bold text-rose-700">
                {t('quiz.incorrect', undefined, locale)}
              </p>
            )}
            <div className="flex justify-end">
              <NeoButton type="submit" variant="primary">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {t('quiz.submit', undefined, locale)}
              </NeoButton>
            </div>
          </form>
        )}
      </div>
    </ModalDialog>
  );
}
