import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MISSIONS } from '../../data/missions';
import { MOLECULES } from '../../data/molecules';
import {
  computeCurrentPeriod,
  DAILY_MOLECULE_BONUS_NA,
  getQuiz3DPool,
  QUIZ_3D_REWARD_NA,
} from '../../engine/progression';
import { getMissionText } from '../../i18n';
import en from '../../i18n/en.json';
import fr from '../../i18n/fr.json';
import { useGameStore } from '../../store/useGameStore';
import { MoleculeMiniPreview } from '../lab3d/MoleculeMiniPreview';
import { DailyMoleculeModal } from '../modals/DailyMoleculeModal';
import { Quiz3DModal } from '../modals/Quiz3DModal';
import { MissionsView } from '../views/MissionsView';
import { TopBar } from '../views/TopBar';

vi.mock('../../store/useGameStore', async () => {
  const actual = await vi.importActual<typeof import('../../store/useGameStore')>(
    '../../store/useGameStore'
  );
  const wrapped = ((selector?: (s: ReturnType<typeof actual.useGameStore.getState>) => unknown) => {
    const state = actual.useGameStore.getState();
    return selector ? selector(state) : state;
  }) as typeof actual.useGameStore;
  Object.assign(wrapped, actual.useGameStore);
  return { ...actual, useGameStore: wrapped };
});

function collectPlaceholderStrings(obj: unknown, prefix = ''): Array<{ key: string; value: string }> {
  if (!obj || typeof obj !== 'object') return [];
  const results: Array<{ key: string; value: string }> = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string' && k.toLowerCase().includes('placeholder')) {
      results.push({ key: path, value: v });
    } else if (v && typeof v === 'object') {
      results.push(...collectPlaceholderStrings(v, path));
    }
  }
  return results;
}

describe('R1, R2 & R5 Quiz 3D UI/i18n integration', () => {
  beforeEach(() => {
    useGameStore.getState().setLocale('fr');
    useGameStore.getState().resetAllProgress();
  });

  it('renders Quiz3DModal 3D preview without leaking target name_fr, name_en, or formula before solving', () => {
    // Unlock Period 2 atoms (H, He, C, N, O) so the pool has distinctive multi-letter names like Méthane/CH4 or Eau/H2O
    const unlocked = [1, 2, 6, 7, 8];
    useGameStore.setState({
      unlockedAtoms: unlocked,
      solvedQuizMoleculeIds: [],
      quizCompletionsCount: 0,
    });

    const period = computeCurrentPeriod(new Set(unlocked));
    const pool = getQuiz3DPool(MOLECULES, unlocked, period);
    expect(pool.length).toBeGreaterThan(1);
    const target = pool[0];

    for (const locale of ['fr', 'en'] as const) {
      useGameStore.getState().setLocale(locale);
      const html = renderToStaticMarkup(<Quiz3DModal open={true} onClose={() => {}} />);

      expect(html).toContain('data-open="true"');
      expect(html).toContain(`+${QUIZ_3D_REWARD_NA} Nₐ`);
      expect(html).toContain(locale === 'fr' ? fr.quiz.previewAria : en.quiz.previewAria);
      expect(html).toContain('notebook-paper');

      // Must NOT leak target molecule name or formula anywhere in rendered HTML/ARIA before solving
      expect(html.toLowerCase()).not.toContain(target.name_fr.toLowerCase());
      expect(html.toLowerCase()).not.toContain(target.name_en.toLowerCase());
      expect(html).not.toContain(target.formula);
    }
  });

  it('supports MoleculeMiniPreview hideLabel and explicit ariaLabel without exposing molecule name', () => {
    const caffeine = MOLECULES.find((m) => m.slug === 'caffeine') ?? MOLECULES[1];
    expect(caffeine).toBeDefined();

    const hiddenHtml = renderToStaticMarkup(
      <MoleculeMiniPreview molecule={caffeine} hideLabel />
    );
    expect(hiddenHtml).toContain(`aria-label="${fr.quiz.previewAria}"`);
    expect(hiddenHtml.toLowerCase()).not.toContain(caffeine.name_fr.toLowerCase());
    expect(hiddenHtml.toLowerCase()).not.toContain(caffeine.name_en.toLowerCase());

    const customHtml = renderToStaticMarkup(
      <MoleculeMiniPreview molecule={caffeine} ariaLabel="Mystery 3D structure" />
    );
    expect(customHtml).toContain('aria-label="Mystery 3D structure"');
    expect(customHtml.toLowerCase()).not.toContain(caffeine.name_fr.toLowerCase());
  });

  it('renders DailyMoleculeModal with calibrated +10 Nₐ reward (not +100 Nₐ)', () => {
    // Unlock Period 3 so the daily challenge card + reward badge render
    useGameStore.setState({
      unlockedAtoms: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    });

    const html = renderToStaticMarkup(<DailyMoleculeModal open={true} onClose={() => {}} />);
    expect(DAILY_MOLECULE_BONUS_NA).toBe(10);
    expect(html).toContain(`+${DAILY_MOLECULE_BONUS_NA} Nₐ`);
    expect(html).not.toContain('+100 Nₐ');
  });

  it('evaluates and displays quiz_3d mission progress and claimability in MissionsView and TopBar', () => {
    // Unlock Period 3 (He=2, Ne=10 unlocked) so unlock-z14 (P3, quiz_3d, target=1) is visible
    useGameStore.setState({
      unlockedAtoms: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      quizCompletionsCount: 0,
      completedQuizDates: [],
    });

    const beforeMissionsHtml = renderToStaticMarkup(<MissionsView />);
    expect(beforeMissionsHtml).toContain('Œil de chimiste (Quiz 3D)');
    expect(beforeMissionsHtml).toContain('0 / 1');

    // Solve 1 quiz molecule via store action -> quizCompletionsCount becomes 1
    const pool = getQuiz3DPool(MOLECULES, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 3);
    const res = useGameStore.getState().submitQuiz3DAnswer(pool[0].id, pool[0].formula);
    expect(res.correct).toBe(true);
    expect(res.rewardNa).toBe(QUIZ_3D_REWARD_NA);
    expect(useGameStore.getState().quizCompletionsCount).toBe(1);

    const afterMissionsHtml = renderToStaticMarkup(<MissionsView />);
    expect(afterMissionsHtml).toContain('Œil de chimiste (Quiz 3D)');
    expect(afterMissionsHtml).toContain('Réclamer (+3 Nₐ)');

    const topBarHtml = renderToStaticMarkup(
      <TopBar onOpenSettings={() => {}} onOpenDaily={() => {}} onOpenQuiz={() => {}} />
    );
    expect(topBarHtml).toContain('1 mission(s) à réclamer');
  });

  it('translates all quiz_3d missions into clean English via getMissionText', () => {
    const quizMissions = MISSIONS.filter((m) => m.mission_type === 'quiz_3d');
    expect(quizMissions.length).toBe(4);

    for (const mission of quizMissions) {
      const enText = getMissionText(mission, 'en');
      expect(enText.title).toMatch(/^Unlock .+ \([A-Za-z]+\)$/);
      expect(enText.description).toContain('3D Quiz challenge');
      expect(enText.description).not.toBe(mission.description_fr);
      expect(enText.description).not.toContain('Réussissez');
    }
  });

  it('ensures all FR/EN input placeholders and Quiz3DModal input contain zero ex:/e.g. hints', () => {
    const examplePattern = /\b(ex|e\.g)\s*[:.]/i;

    for (const entry of [...collectPlaceholderStrings(fr), ...collectPlaceholderStrings(en)]) {
      expect(entry.value, `Placeholder ${entry.key} contains example hint`).not.toMatch(
        examplePattern
      );
    }

    for (const locale of ['fr', 'en'] as const) {
      useGameStore.getState().setLocale(locale);
      const html = renderToStaticMarkup(<Quiz3DModal open={true} onClose={() => {}} />);
      const placeholderMatch = html.match(/placeholder="([^"]*)"/);
      expect(placeholderMatch).not.toBeNull();
      expect(placeholderMatch![1]).not.toMatch(examplePattern);
    }
  });
});
