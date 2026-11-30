import { useMemo, useState } from 'react';
import { ArrowLeftRight, FlaskConical, LayoutGrid, List, Lock, Sparkles } from 'lucide-react';
import { ATOMS, FAMILY_COLORS } from '../../data/atoms';
import { MISSION_BY_REWARD_Z } from '../../data/missions';
import { MOLECULES } from '../../data/molecules';
import {
  computeCurrentPeriod,
  evaluateMissionProgress,
  isMoleculeCraftable,
} from '../../engine/progression';
import { useViewport } from '../../hooks/useViewport';
import { getAtomName, getMissionText, getMoleculeName, t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import type { AtomElement } from '../../types/chemistry';
import { FormattedFormula } from '../../utils/formatFormula';
import { ModalDialog } from '../ui/ModalDialog';
import { NeoButton } from '../ui/NeoButton';

export function PeriodicTableView() {
  const unlockedAtoms = useGameStore((s) => s.unlockedAtoms);
  const discoveredMolecules = useGameStore((s) => s.discoveredMolecules);
  const claimedMissions = useGameStore((s) => s.claimedMissions);
  const completedDailyDates = useGameStore((s) => s.completedDailyDates);
  const completedQuizDates = useGameStore((s) => s.completedQuizDates);
  const quizCompletionsCount = useGameStore((s) => s.quizCompletionsCount);
  const locale = useGameStore((s) => s.locale);
  const claimMission = useGameStore((s) => s.claimMission);
  const loadMoleculeInLab = useGameStore((s) => s.loadMoleculeInLab);
  const setSelectedAtomZ = useGameStore((s) => s.setSelectedAtomZ);
  const setActiveView = useGameStore((s) => s.setActiveView);

  const { width } = useViewport();
  const [selectedAtom, setSelectedAtom] = useState<AtomElement | null>(null);
  const [viewOverride, setViewOverride] = useState<'compact' | 'table' | null>(null);

  const effectiveMode: 'compact' | 'table' = viewOverride ?? (width < 640 ? 'compact' : 'table');

  const unlockedSet = useMemo(() => new Set(unlockedAtoms), [unlockedAtoms]);
  const discoveredSet = useMemo(() => new Set(Object.keys(discoveredMolecules)), [discoveredMolecules]);
  const currentPeriod = useMemo(() => computeCurrentPeriod(unlockedSet), [unlockedSet]);

  const atomsByPeriod = useMemo(() => {
    const periods = new Map<number, AtomElement[]>();
    for (const atom of ATOMS) {
      const list = periods.get(atom.period) ?? [];
      list.push(atom);
      periods.set(atom.period, list);
    }
    return Array.from(periods.entries()).sort((a, b) => a[0] - b[0]);
  }, []);

  const mainGrid = useMemo(
    () => ATOMS.filter((a) => a.group_num !== null),
    []
  );
  const lanthanides = useMemo(
    () => ATOMS.filter((a) => a.atomic_number >= 57 && a.atomic_number <= 71),
    []
  );
  const actinides = useMemo(
    () => ATOMS.filter((a) => a.atomic_number >= 89 && a.atomic_number <= 103),
    []
  );

  const discoveredWithSelected = useMemo(() => {
    if (!selectedAtom) return [];
    return MOLECULES.filter(
      (m) =>
        discoveredSet.has(m.id) &&
        (m.atom_composition[selectedAtom.atomic_number] ?? 0) > 0
    );
  }, [selectedAtom, discoveredSet]);

  const craftableWithSelected = useMemo(() => {
    if (!selectedAtom) return [];
    return MOLECULES.filter(
      (molecule) =>
        (molecule.atom_composition[selectedAtom.atomic_number] ?? 0) > 0 &&
        isMoleculeCraftable(molecule, unlockedSet, currentPeriod)
    );
  }, [selectedAtom, unlockedSet, currentPeriod]);

  const missingCraftableWithSelected = useMemo(
    () => craftableWithSelected.filter((molecule) => !discoveredSet.has(molecule.id)).length,
    [craftableWithSelected, discoveredSet]
  );

  const selectedMission = selectedAtom
    ? MISSION_BY_REWARD_Z.get(selectedAtom.atomic_number) ?? null
    : null;

  const selectedMissionEval = useMemo(() => {
    if (!selectedMission) return null;
    return evaluateMissionProgress(
      selectedMission,
      {
        unlockedAtoms: unlockedSet,
        discoveredMolecules: discoveredSet,
        currentPeriod,
        dailyCompletionsCount: completedDailyDates.length,
        quizCompletionsCount: Math.max(quizCompletionsCount, completedQuizDates.length),
      },
      MOLECULES
    );
  }, [
    selectedMission,
    unlockedSet,
    discoveredSet,
    currentPeriod,
    completedDailyDates,
    quizCompletionsCount,
    completedQuizDates,
  ]);

  const renderCell = (atom: AtomElement, style?: React.CSSProperties) => {
    const isUnlocked = unlockedSet.has(atom.atomic_number);
    const fam = FAMILY_COLORS[atom.family];
    return (
      <button
        key={atom.atomic_number}
        type="button"
        style={{
          ...style,
          backgroundColor: isUnlocked ? fam.bg : '#e4e4e7',
        }}
        onClick={() => setSelectedAtom(atom)}
        aria-label={`${getAtomName(atom, locale)} (${atom.symbol}), Z=${atom.atomic_number}, ${
          isUnlocked
            ? t('periodic.unlocked', undefined, locale)
            : t('periodic.locked', undefined, locale)
        }`}
        className={`touch-target relative flex min-h-[3.5rem] flex-col items-center justify-center rounded-lg border-2 border-zinc-900 p-1 text-center transition-transform [@media(hover:hover)]:hover:-translate-y-0.5 ${
          isUnlocked
            ? 'shadow-[2px_2px_0px_#18181b] text-zinc-900'
            : 'opacity-70 text-zinc-600'
        } ${atom.is_noble_gas && isUnlocked ? 'ring-2 ring-amber-400' : ''}`}
      >
        <span className="absolute top-0.5 left-1 font-mono text-[9px] font-bold">
          {atom.atomic_number}
        </span>
        {!isUnlocked && (
          <Lock
            className="absolute top-0.5 right-0.5 h-2.5 w-2.5 text-zinc-500"
            aria-hidden="true"
          />
        )}
        <span className="mt-1 font-display text-sm font-bold leading-none">{atom.symbol}</span>
        <span className="mt-0.5 max-w-full truncate text-[8px] font-semibold leading-tight">
          {getAtomName(atom, locale)}
        </span>
      </button>
    );
  };

  return (
    <div className="mx-auto max-w-[1520px] space-y-4 p-3 sm:space-y-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
            {t('periodic.title', undefined, locale)}
          </h1>
          <p className="text-xs font-semibold text-zinc-700 sm:text-sm">
            {t('periodic.unlockedCount', { count: unlockedAtoms.length }, locale)} ·{' '}
            {t('periodic.subtitle', undefined, locale)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="md:hidden">
            <NeoButton
              size="sm"
              onClick={() =>
                setViewOverride(effectiveMode === 'compact' ? 'table' : 'compact')
              }
              aria-pressed={effectiveMode === 'compact'}
              className="touch-target"
            >
              {effectiveMode === 'compact' ? (
                <>
                  <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                  {locale === 'fr' ? 'Tableau 18 col.' : '18-Col Table'}
                </>
              ) : (
                <>
                  <List className="h-4 w-4" aria-hidden="true" />
                  {locale === 'fr' ? 'Vue par période' : 'Period List'}
                </>
              )}
            </NeoButton>
          </div>

          {/* Légende familles */}
          <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
            {(Object.keys(FAMILY_COLORS) as (keyof typeof FAMILY_COLORS)[]).map((fam) => (
              <span
                key={fam}
                style={{ backgroundColor: FAMILY_COLORS[fam].bg }}
                className="rounded-md border border-zinc-900 px-2 py-0.5 text-zinc-900"
              >
                {t(`periodic.families.${fam}`, undefined, locale)}
              </span>
            ))}
          </div>
        </div>
      </div>

      {effectiveMode === 'compact' ? (
        <div className="space-y-3">
          {atomsByPeriod.map(([period, atoms]) => {
            const periodUnlockedCount = atoms.filter((a) => unlockedSet.has(a.atomic_number)).length;
            return (
              <section
                key={period}
                aria-labelledby={`period-group-${period}`}
                className="neo-card space-y-2.5 bg-white/95 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2
                    id={`period-group-${period}`}
                    className="font-display text-sm font-bold text-zinc-900"
                  >
                    {t('nav.period', { n: period }, locale)}
                  </h2>
                  <span className="rounded-md border border-zinc-900 bg-amber-100 px-2 py-0.5 font-mono text-[11px] font-bold text-zinc-900">
                    {periodUnlockedCount} / {atoms.length}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 min-[420px]:grid-cols-4 sm:grid-cols-6">
                  {atoms.map((atom) => renderCell(atom))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        /* Grille principale 18 colonnes (scrollable horizontalement sur mobile/tablette) */
        <div className="neo-card overflow-x-auto bg-white/95 p-3 sm:p-4">
          <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-zinc-600 lg:hidden">
            <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {locale === 'fr'
                ? 'Faites défiler horizontalement pour explorer les 18 colonnes'
                : 'Scroll horizontally to explore all 18 columns'}
            </span>
          </div>
          <div className="min-w-[980px] space-y-4">
            <div className="grid grid-cols-18 gap-1.5">
              {mainGrid.map((atom) =>
                renderCell(atom, {
                  gridColumn: atom.group_num!,
                  gridRow: atom.period,
                })
              )}
              {/* Repères Lanthanides & Actinides dans la colonne 3 */}
              <div
                style={{ gridColumn: 3, gridRow: 6 }}
                className="flex items-center justify-center rounded-lg border-2 border-dashed border-teal-700 bg-teal-50 font-mono text-[10px] font-bold text-teal-900"
              >
                57–71
              </div>
              <div
                style={{ gridColumn: 3, gridRow: 7 }}
                className="flex items-center justify-center rounded-lg border-2 border-dashed border-fuchsia-700 bg-fuchsia-50 font-mono text-[10px] font-bold text-fuchsia-900"
              >
                89–103
              </div>
            </div>

            {/* Lanthanides & Actinides */}
            <div className="space-y-1.5 pt-2">
              <div className="grid grid-cols-18 gap-1.5">
                <div className="col-span-3 flex items-center justify-end pr-2 font-display text-xs font-bold text-teal-900">
                  {t('periodic.lanthanides', undefined, locale)}
                </div>
                {lanthanides.map((a) => renderCell(a))}
              </div>
              <div className="grid grid-cols-18 gap-1.5">
                <div className="col-span-3 flex items-center justify-end pr-2 font-display text-xs font-bold text-fuchsia-900">
                  {t('periodic.actinides', undefined, locale)}
                </div>
                {actinides.map((a) => renderCell(a))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fiche détaillée de l'atome (native <dialog>) */}
      {selectedAtom && (
        <ModalDialog
          open={Boolean(selectedAtom)}
          onClose={() => setSelectedAtom(null)}
          title={`${selectedAtom.symbol} — ${getAtomName(selectedAtom, locale)}`}
          subtitle={`${locale === 'en' ? selectedAtom.name_fr : selectedAtom.name_en} · ${t(`periodic.families.${selectedAtom.family}`, undefined, locale)}`}
          maxWidthClass="max-w-lg"
        >
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center gap-3 rounded-xl border-2 border-zinc-900 bg-white p-3 sm:gap-4 sm:p-4">
              <div
                style={{ backgroundColor: selectedAtom.cpk_color }}
                className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-zinc-900 shadow-[3px_3px_0px_#18181b] sm:h-16 sm:w-16"
              >
                <span className="rounded bg-white/80 px-1 font-mono text-[10px] font-bold text-zinc-900">
                  Z={selectedAtom.atomic_number}
                </span>
                <span className="mt-0.5 rounded bg-white/85 px-1.5 font-display text-xl font-bold leading-none text-zinc-900 sm:text-2xl">
                  {selectedAtom.symbol}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-md border border-zinc-900 px-2 py-0.5 text-xs font-bold ${
                      unlockedSet.has(selectedAtom.atomic_number)
                        ? 'bg-emerald-200 text-emerald-950'
                        : 'bg-zinc-200 text-zinc-700'
                    }`}
                  >
                    {unlockedSet.has(selectedAtom.atomic_number)
                      ? t('periodic.unlocked', undefined, locale)
                      : t('periodic.locked', undefined, locale)}
                  </span>
                  {selectedAtom.is_noble_gas && (
                    <span className="rounded-md border border-zinc-900 bg-violet-200 px-2 py-0.5 text-xs font-bold">
                      {t('nav.period', { n: selectedAtom.period }, locale)}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 break-words text-xs font-semibold text-zinc-700">
                  {selectedMission
                    ? getMissionText(selectedMission, locale).description
                    : selectedAtom.unlock_order_hint}
                </p>
              </div>
            </div>

            {/* Si verrouillé mais mission déjà prête, proposer de réclamer directement */}
            {!unlockedSet.has(selectedAtom.atomic_number) && selectedMission && selectedMissionEval && (
              <div className="rounded-xl border-2 border-zinc-900 bg-amber-50 p-3 text-xs sm:p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0 font-bold text-zinc-900">
                    {getMissionText(selectedMission, locale).title}
                  </span>
                  <span className="shrink-0 font-mono font-bold">
                    {Math.min(selectedMissionEval.progress, selectedMissionEval.target)} /{' '}
                    {selectedMissionEval.target}
                  </span>
                </div>
                {selectedMission.required_period > currentPeriod ? (
                  <p className="mt-1 text-zinc-600">
                    {t('periodic.requiresPeriod', { period: selectedMission.required_period }, locale)}
                  </p>
                ) : selectedMissionEval.isComplete && !claimedMissions.includes(selectedMission.id) ? (
                  <div className="mt-2">
                    <NeoButton
                      variant="emerald"
                      size="sm"
                      onClick={() => claimMission(selectedMission.id)}
                      className="touch-target w-full sm:w-auto"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      {t(
                        'periodic.unlockNow',
                        { symbol: selectedAtom.symbol, na: selectedMission.reward_na },
                        locale
                      )}
                    </NeoButton>
                  </div>
                ) : null}
              </div>
            )}

            {/* Données scientifiques type Wikipédia / Tableau périodique */}
            <dl className="grid grid-cols-1 gap-2.5 rounded-xl border-2 border-zinc-900 bg-white p-3 text-xs min-[380px]:grid-cols-2 sm:p-4">
              <div className="min-w-0">
                <dt className="font-bold text-zinc-500">{t('periodic.atomicMass', undefined, locale)}</dt>
                <dd className="font-mono font-bold text-zinc-900">{selectedAtom.atomic_mass} u</dd>
              </div>
              <div className="min-w-0">
                <dt className="font-bold text-zinc-500">{t('periodic.periodGroup', undefined, locale)}</dt>
                <dd className="font-mono font-bold text-zinc-900">
                  P{selectedAtom.period} / G{selectedAtom.group_num ?? 'f'}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-bold text-zinc-500">{t('periodic.block', undefined, locale)}</dt>
                <dd className="font-mono font-bold text-zinc-900">{selectedAtom.block}</dd>
              </div>
              <div className="min-w-0">
                <dt className="font-bold text-zinc-500">{t('periodic.electronConfig', undefined, locale)}</dt>
                <dd className="break-words font-mono font-bold text-zinc-900">{selectedAtom.electron_config}</dd>
              </div>
              <div className="min-w-0">
                <dt className="font-bold text-zinc-500">{t('periodic.ionization', undefined, locale)}</dt>
                <dd className="font-mono font-bold text-zinc-900">
                  {selectedAtom.ionization_ev !== null ? `${selectedAtom.ionization_ev} eV` : '—'}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-bold text-zinc-500">{t('periodic.electronegativity', undefined, locale)}</dt>
                <dd className="font-mono font-bold text-zinc-900">
                  {selectedAtom.electronegativity !== null ? selectedAtom.electronegativity : '—'}
                </dd>
              </div>
              <div className="min-w-0 min-[380px]:col-span-2">
                <dt className="font-bold text-zinc-500">{t('periodic.valences', undefined, locale)}</dt>
                <dd className="font-mono font-bold text-zinc-900">
                  {selectedAtom.allowed_valences.length > 0
                    ? selectedAtom.allowed_valences.join(', ')
                    : t('periodic.inert', undefined, locale)}
                </dd>
              </div>
            </dl>

            {/* Liste des molécules découvertes contenant cet atome */}
            <p className="rounded-xl border-2 border-zinc-900 bg-amber-50 p-3 text-xs font-semibold text-zinc-800">
              {t(
                'periodic.atomMoleculeProgress',
                { found: discoveredWithSelected.length, missing: missingCraftableWithSelected },
                locale
              )}
            </p>
            <div className="space-y-2">
              <h2 className="font-display text-sm font-bold text-zinc-900">
                {t('periodic.discoveredWith', { symbol: selectedAtom.symbol }, locale)} (
                {discoveredWithSelected.length})
              </h2>
              {discoveredWithSelected.length === 0 ? (
                <p className="text-xs italic text-zinc-600">
                  {t('periodic.noneDiscoveredWith', undefined, locale)}
                </p>
              ) : (
                <ul className="flex flex-wrap gap-1.5">
                  {discoveredWithSelected.map((mol) => (
                    <li key={mol.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAtom(null);
                          loadMoleculeInLab(mol.id);
                        }}
                        className="touch-target inline-flex items-center gap-1 rounded-lg border-2 border-zinc-900 bg-white px-3 py-1.5 text-xs font-bold shadow-[2px_2px_0px_#18181b] [@media(hover:hover)]:hover:bg-amber-100"
                      >
                        {getMoleculeName(mol, locale)} (
                        <FormattedFormula formula={mol.formula} charge={mol.charge} />)
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {unlockedSet.has(selectedAtom.atomic_number) && !selectedAtom.is_noble_gas && (
              <div className="flex justify-stretch pt-1 sm:justify-end">
                <NeoButton
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setSelectedAtomZ(selectedAtom.atomic_number);
                    setActiveView('lab');
                    setSelectedAtom(null);
                  }}
                  className="touch-target w-full sm:w-auto"
                >
                  <FlaskConical className="h-4 w-4" aria-hidden="true" />
                  {t('periodic.useInLab', { symbol: selectedAtom.symbol }, locale)}
                </NeoButton>
              </div>
            )}
          </div>
        </ModalDialog>
      )}
    </div>
  );
}
