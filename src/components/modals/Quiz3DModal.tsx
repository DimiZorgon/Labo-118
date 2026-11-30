import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, BrainCircuit, CheckCircle2, RefreshCw, Sparkles } from 'lucide-react';
import { MOLECULES } from '../../data/molecules';
import {
  computeCurrentPeriod,
  getQuiz3DPool,
  getTodayIsoDate,
  QUIZ_3D_REWARD_NA,
} from '../../engine/progression';
import { getMoleculeName, t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import type { MoleculeDefinition } from '../../types/chemistry';
import { FormattedFormula } from '../../utils/formatFormula';
import { MoleculeMiniPreview } from '../lab3d/MoleculeMiniPreview';
import { ModalDialog } from '../ui/ModalDialog';
import { NeoButton } from '../ui/NeoButton';

function pickNextQuizMolecule(
  pool: MoleculeDefinition[],
  solvedIds: string[],
  excludeId?: string | null,
  preferRandom = false
): MoleculeDefinition {
  const solvedSet = new Set(solvedIds);
  const unsolved = pool.filter((m) => !solvedSet.has(m.id) && m.id !== excludeId);
  const withoutExcluded = pool.filter((m) => m.id !== excludeId);
  const candidates =
    unsolved.length > 0
      ? unsolved
      : withoutExcluded.length > 0
        ? withoutExcluded
        : pool;

  if (preferRandom && candidates.length > 1) {
    return candidates[Math.floor(Math.random() * candidates.length)];
  }
  return candidates[0];
}

export function Quiz3DModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const locale = useGameStore((s) => s.locale);
  const unlockedAtoms = useGameStore((s) => s.unlockedAtoms);
  const solvedQuizMoleculeIds = useGameStore((s) => s.solvedQuizMoleculeIds);
  const quizCompletionsCount = useGameStore((s) => s.quizCompletionsCount);
  const completedQuizDates = useGameStore((s) => s.completedQuizDates);
  const submitQuiz3DAnswer = useGameStore((s) => s.submitQuiz3DAnswer);

  const today = getTodayIsoDate();
  const currentPeriod = useMemo(
    () => computeCurrentPeriod(new Set(unlockedAtoms)),
    [unlockedAtoms]
  );
  const pool = useMemo(
    () => getQuiz3DPool(MOLECULES, unlockedAtoms, currentPeriod),
    [unlockedAtoms, currentPeriod]
  );

  const [currentMoleculeId, setCurrentMoleculeId] = useState<string | null>(null);
  const [answer, setAnswer] = useState('');
  const [solvedResult, setSolvedResult] = useState<{
    rewardNa: number;
    alreadySolved: boolean;
  } | null>(null);
  const [isWrong, setIsWrong] = useState(false);

  const molecule = useMemo(() => {
    if (currentMoleculeId) {
      const found = pool.find((m) => m.id === currentMoleculeId);
      if (found) return found;
    }
    return pickNextQuizMolecule(pool, solvedQuizMoleculeIds, null, false);
  }, [currentMoleculeId, pool, solvedQuizMoleculeIds]);

  useEffect(() => {
    if (!open) return;
    const currentSolved = useGameStore.getState().solvedQuizMoleculeIds;
    const next = pickNextQuizMolecule(pool, currentSolved, null, false);
    setCurrentMoleculeId(next.id);
    setAnswer('');
    setSolvedResult(null);
    setIsWrong(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const totalQuizCount = Math.max(quizCompletionsCount, completedQuizDates.length);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCurrentMoleculeId(molecule.id);
    const result = submitQuiz3DAnswer(molecule.id, answer);
    if (result.correct) {
      setSolvedResult({
        rewardNa: result.rewardNa,
        alreadySolved: result.alreadySolved,
      });
      setIsWrong(false);
    } else {
      setIsWrong(true);
    }
  };

  const handleNextMolecule = () => {
    const next = pickNextQuizMolecule(pool, solvedQuizMoleculeIds, molecule.id, true);
    setCurrentMoleculeId(next.id);
    setAnswer('');
    setSolvedResult(null);
    setIsWrong(false);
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
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-zinc-900 bg-sky-100 px-3.5 py-2.5 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5">
            <BrainCircuit className="h-4 w-4 text-sky-700" aria-hidden="true" />
            {t('quiz.instruction', undefined, locale)}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="shrink-0 rounded-md border border-zinc-900 bg-white px-2 py-0.5 font-mono">
              {t('quiz.solvedCount', { count: totalQuizCount }, locale)}
            </span>
            <span className="shrink-0 rounded-md border border-zinc-900 bg-emerald-300 px-2 py-0.5 font-mono">
              +{QUIZ_3D_REWARD_NA} Nₐ
            </span>
          </div>
        </div>

        <MoleculeMiniPreview
          molecule={molecule}
          heightClass="h-60"
          ariaLabel={t('quiz.previewAria', undefined, locale)}
          hideLabel
        />

        {solvedResult ? (
          <div className="space-y-3 rounded-xl border-2 border-zinc-900 bg-emerald-100 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-sm font-bold text-emerald-950">
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                {t('quiz.correct', undefined, locale)}
              </p>
              {solvedResult.rewardNa > 0 && (
                <span className="rounded-md border border-zinc-900 bg-emerald-300 px-2 py-0.5 font-mono text-xs font-bold">
                  +{solvedResult.rewardNa} Nₐ
                </span>
              )}
            </div>
            {solvedResult.alreadySolved && solvedResult.rewardNa === 0 && (
              <p className="text-xs font-semibold text-emerald-900">
                {t('quiz.alreadySolvedNote', undefined, locale)}
              </p>
            )}
            <p className="font-display text-xl font-bold text-zinc-900">
              {getMoleculeName(molecule, locale)}
            </p>
            <p className="font-mono text-sm font-bold text-zinc-800">
              <FormattedFormula formula={molecule.formula} charge={molecule.charge} />
            </p>
            {pool.length > 1 && (
              <div className="flex justify-end pt-1">
                <NeoButton type="button" variant="primary" onClick={handleNextMolecule}>
                  {t('quiz.next', undefined, locale)}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </NeoButton>
              </div>
            )}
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
            <div className="flex flex-wrap items-center justify-between gap-2">
              {pool.length > 1 ? (
                <NeoButton type="button" size="sm" onClick={handleNextMolecule}>
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('quiz.skip', undefined, locale)}
                </NeoButton>
              ) : (
                <span />
              )}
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
