import { useEffect, useMemo, useState } from 'react';
import { FlaskConical, Lock, Search } from 'lucide-react';
import { ATOM_BY_Z } from '../../data/atoms';
import { MOLECULES } from '../../data/molecules';
import { computeCurrentPeriod, isMoleculeCraftable } from '../../engine/progression';
import { getAtomName, getMoleculeDescription, getMoleculeName, t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import type { MoleculeDefinition } from '../../types/chemistry';
import { FormattedFormula } from '../../utils/formatFormula';
import { MoleculeMiniPreview } from '../lab3d/MoleculeMiniPreview';
import { AcademicInfoPanel } from '../ui/AcademicInfoPanel';
import { ModalDialog } from '../ui/ModalDialog';
import { NeoButton } from '../ui/NeoButton';

type CodexFilter = 'all' | 'ions' | 'isomers' | 'rings';

export interface CodexViewProps {
  initialAtomFilterZ?: number;
  initialShowDiscovered?: boolean;
}

export function computeCodexAtomStats(
  atomFilterZ: number,
  discoveredSet: Set<string>,
  unlockedSet: Set<number>,
  currentPeriod: number,
  catalog: MoleculeDefinition[] = MOLECULES
) {
  if (atomFilterZ <= 0) return null;
  const atom = ATOM_BY_Z.get(atomFilterZ);
  if (!atom) return null;
  let createdCount = 0;
  let missingCraftableCount = 0;
  for (const m of catalog) {
    if ((m.atom_composition[atomFilterZ] ?? 0) <= 0) continue;
    if (discoveredSet.has(m.id)) {
      createdCount += 1;
    } else if (isMoleculeCraftable(m, unlockedSet, currentPeriod)) {
      missingCraftableCount += 1;
    }
  }
  return { atom, createdCount, missingCraftableCount };
}

export function CodexView({
  initialAtomFilterZ = 0,
  initialShowDiscovered = false,
}: CodexViewProps = {}) {
  const discoveredMolecules = useGameStore((s) => s.discoveredMolecules);
  const unlockedAtoms = useGameStore((s) => s.unlockedAtoms);
  const loadMoleculeInLab = useGameStore((s) => s.loadMoleculeInLab);
  const locale = useGameStore((s) => s.locale);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CodexFilter>('all');
  const [showDiscovered, setShowDiscovered] = useState(initialShowDiscovered);
  const [hideIsomerFamilies, setHideIsomerFamilies] = useState(false);
  const [atomFilterZ, setAtomFilterZ] = useState<number>(initialAtomFilterZ);
  const [selectedMol, setSelectedMol] = useState<MoleculeDefinition | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(120);

  useEffect(() => {
    setVisibleLimit(120);
  }, [query, filter, showDiscovered, hideIsomerFamilies, atomFilterZ]);

  const discoveredSet = useMemo(() => new Set(Object.keys(discoveredMolecules)), [discoveredMolecules]);
  const unlockedSet = useMemo(() => new Set(unlockedAtoms), [unlockedAtoms]);
  const currentPeriod = useMemo(() => computeCurrentPeriod(unlockedSet), [unlockedSet]);

  const selectedAtomStats = useMemo(
    () => computeCodexAtomStats(atomFilterZ, discoveredSet, unlockedSet, currentPeriod),
    [atomFilterZ, discoveredSet, unlockedSet, currentPeriod]
  );

  const familyTotalMap = useMemo(() => {
    const map = new Map<string, { total: number; found: number }>();
    for (const m of MOLECULES) {
      if (!m.isomer_group_key) continue;
      const entry = map.get(m.isomer_group_key) ?? { total: 0, found: 0 };
      entry.total += 1;
      if (discoveredSet.has(m.id)) entry.found += 1;
      map.set(m.isomer_group_key, entry);
    }
    return map;
  }, [discoveredSet]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MOLECULES.filter((m) => {
      const isFound = discoveredSet.has(m.id);
      if (!showDiscovered && isFound) return false;
      if (hideIsomerFamilies && m.isomer_group_key) return false;
      if (filter === 'ions' && !m.is_ion) return false;
      if (filter === 'isomers' && !m.isomer_group_key) return false;
      if (filter === 'rings' && !m.has_ring) return false;
      if (atomFilterZ > 0 && !(m.atom_composition[atomFilterZ] > 0)) return false;

      if (!q) return true;
      if (!isFound) return false;
      return (
        m.name_fr.toLowerCase().includes(q) ||
        m.name_en.toLowerCase().includes(q) ||
        m.formula.toLowerCase().includes(q) ||
        m.academic_info_json.chemical_family.toLowerCase().includes(q)
      );
    });
  }, [query, filter, showDiscovered, hideIsomerFamilies, atomFilterZ, discoveredSet]);

  // Separate isomer groups (for native <details> accordion) and standalone molecules
  const { isomerGroups, standalones } = useMemo(() => {
    const groups = new Map<string, MoleculeDefinition[]>();
    const singles: MoleculeDefinition[] = [];
    for (const m of filtered) {
      if (m.isomer_group_key) {
        const list = groups.get(m.isomer_group_key) ?? [];
        list.push(m);
        groups.set(m.isomer_group_key, list);
      } else {
        singles.push(m);
      }
    }
    return {
      isomerGroups: Array.from(groups.entries()),
      standalones: singles,
    };
  }, [filtered]);

  const renderMoleculeCard = (mol: MoleculeDefinition) => {
    const found = discoveredSet.has(mol.id);
    return (
      <button
        key={mol.id}
        type="button"
        disabled={!found}
        onClick={() => {
          setSelectedMol(mol);
        }}
        className={`flex min-w-0 flex-col justify-between rounded-xl border-2 border-zinc-900 p-3.5 text-left transition-transform ${
          found
            ? 'bg-white shadow-[3px_3px_0px_#18181b] [@media(hover:hover)]:hover:-translate-y-0.5 cursor-pointer'
            : 'bg-zinc-100/80 text-zinc-500 cursor-not-allowed'
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-2">
            <span className="min-w-0 break-words font-display text-base font-bold leading-snug text-zinc-900">
              {found ? getMoleculeName(mol, locale) : '???'}
            </span>
            <span className="shrink-0 rounded-md border border-zinc-900 bg-amber-100 px-1.5 py-0.5 text-xs font-bold text-zinc-900">
              {found ? (
                <FormattedFormula formula={mol.formula} charge={mol.charge} />
              ) : (
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </span>
          </div>
          <p className="mt-1.5 line-clamp-2 text-xs text-zinc-600">
            {found
              ? getMoleculeDescription(mol, locale)
              : `${t('codex.undiscovered', undefined, locale)} · P${mol.min_period_required}+ (${mol.atom_count} ${t('nav.atomsUnit', undefined, locale)})`}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
          <span className="rounded border border-zinc-900 bg-zinc-50 px-1.5 py-0.5 font-mono">
            P{mol.min_period_required}
          </span>
          {mol.is_ion && (
            <span className="rounded border border-zinc-900 bg-sky-200 px-1.5 py-0.5">
              {t('codex.badgeIon', undefined, locale)}
            </span>
          )}
          {mol.has_ring && (
            <span className="rounded border border-zinc-900 bg-violet-200 px-1.5 py-0.5">
              {t('codex.badgeRing', undefined, locale)}
            </span>
          )}
          {found && mol.auto_unlock_isomers && (
            <span className="rounded border border-zinc-900 bg-emerald-200 px-1.5 py-0.5">
              {t('codex.badgeStereoisomers', undefined, locale)}
            </span>
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-3 sm:space-y-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
            {t('codex.title', undefined, locale)}
          </h1>
          <p className="text-xs font-semibold text-zinc-700 sm:text-sm">
            {t('codex.subtitle', { found: discoveredSet.size, total: MOLECULES.length }, locale)}
          </p>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="neo-card flex flex-wrap items-center gap-2.5 bg-white p-3 sm:p-3.5">
        <div className="relative w-full min-w-0 sm:w-auto sm:min-w-[220px] sm:flex-1">
          <label htmlFor="codex-search" className="visually-hidden">
            {t('codex.searchLabel', undefined, locale)}
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500"
            aria-hidden="true"
          />
          <input
            id="codex-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('codex.searchPlaceholder', undefined, locale)}
            className="w-full rounded-lg border-2 border-zinc-900 bg-amber-50/40 py-2 pr-3 pl-9 text-sm font-medium"
          />
        </div>

        <div className="flex w-full flex-wrap gap-1.5 sm:w-auto">
          {(
            [
              ['all', t('codex.filterAll', undefined, locale)],
              ['isomers', t('codex.filterIsomers', undefined, locale)],
              ['ions', t('codex.filterIons', undefined, locale)],
              ['rings', t('codex.filterRings', undefined, locale)],
            ] as [CodexFilter, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className="neo-btn touch-target px-2.5 py-1.5 text-xs"
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={showDiscovered}
            onClick={() => setShowDiscovered((visible) => !visible)}
            className="neo-btn touch-target px-2.5 py-1.5 text-xs"
          >
            {t(showDiscovered ? 'codex.hideDiscovered' : 'codex.showDiscovered', undefined, locale)}
          </button>
          <button
            type="button"
            aria-pressed={hideIsomerFamilies}
            onClick={() => setHideIsomerFamilies((hidden) => !hidden)}
            className="neo-btn touch-target px-2.5 py-1.5 text-xs"
          >
            {t(hideIsomerFamilies ? 'codex.showIsomerFamilies' : 'codex.hideIsomerFamilies', undefined, locale)}
          </button>
        </div>

        <div className="w-full min-w-0 sm:w-auto">
          <label htmlFor="codex-atom-filter" className="visually-hidden">
            {t('codex.atomFilterLabel', undefined, locale)}
          </label>
          <select
            id="codex-atom-filter"
            value={atomFilterZ}
            onChange={(e) => setAtomFilterZ(Number(e.target.value))}
            className="touch-target w-full max-w-full min-w-0 rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-2 text-xs font-bold sm:w-auto"
          >
            <option value={0}>{t('codex.allAtoms', undefined, locale)}</option>
            {unlockedAtoms.map((z) => {
              const a = ATOM_BY_Z.get(z);
              if (!a || a.is_noble_gas) return null;
              return (
                <option key={z} value={z}>
                  {t(
                    'codex.containsAtom',
                    { symbol: a.symbol, name: getAtomName(a, locale) },
                    locale
                  )}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Statistiques pour l'atome sélectionné */}
      {selectedAtomStats && (
        <div
          role="status"
          data-testid="codex-atom-stats"
          className="neo-card-sm flex flex-wrap items-center justify-between gap-2 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-zinc-900 sm:text-sm"
        >
          <span>
            {t(
              'codex.atomStats',
              {
                symbol: selectedAtomStats.atom.symbol,
                name: getAtomName(selectedAtomStats.atom, locale),
                created: selectedAtomStats.createdCount,
                missing: selectedAtomStats.missingCraftableCount,
              },
              locale
            )}
          </span>
        </div>
      )}

      {/* Familles d'isomères regroupées en accordéons natifs <details>/<summary> */}
      {isomerGroups.length > 0 && (
        <section aria-labelledby="codex-isomers-heading" className="space-y-3">
          <h2 id="codex-isomers-heading" className="font-display text-lg font-bold text-zinc-900">
            {t('codex.isomerFamiliesHeading', { count: isomerGroups.length }, locale)}
          </h2>
          <div className="space-y-3">
            {isomerGroups.map(([formulaKey, items]) => {
              const familyStats = familyTotalMap.get(formulaKey);
              const foundCount =
                familyStats?.found ?? items.filter((m) => discoveredSet.has(m.id)).length;
              const totalCount = familyStats?.total ?? items.length;
              return (
                <details
                  key={formulaKey}
                  className="neo-accordion"
                >
                  {/* Pas de heading dans <summary> (modern-web-guidance: accordion) */}
                  <summary>
                    <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="min-w-0 break-words">
                        {t('codex.isomerFamilyLabel', undefined, locale)}{' '}
                        <FormattedFormula
                          formula={formulaKey}
                          charge={items[0]?.charge}
                          className="ml-1 rounded border border-zinc-900 bg-white px-1.5 py-0.5"
                        />
                      </span>
                      <span className="shrink-0 rounded-md border border-zinc-900 bg-white px-2 py-0.5 font-mono text-xs">
                        {t('codex.foundRatio', { found: foundCount, total: totalCount }, locale)}
                      </span>
                    </span>
                  </summary>
                  <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-3.5 lg:grid-cols-3">
                    {items.map(renderMoleculeCard)}
                  </div>
                </details>
              );
            })}
          </div>
        </section>
      )}

      {/* Molécules individuelles */}
      {standalones.length > 0 && (
        <section aria-labelledby="codex-singles-heading" className="space-y-3">
          <h2 id="codex-singles-heading" className="font-display text-lg font-bold text-zinc-900">
            {t('codex.moleculesHeading', { count: standalones.length }, locale)}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {standalones.slice(0, visibleLimit).map(renderMoleculeCard)}
          </div>
          {visibleLimit < standalones.length && (
            <div className="flex justify-center">
              <NeoButton
                type="button"
                variant="default"
                onClick={() => setVisibleLimit((limit) => limit + 120)}
              >
                {locale === 'fr'
                  ? `Afficher plus (${Math.min(120, standalones.length - visibleLimit)})`
                  : `Show more (${Math.min(120, standalones.length - visibleLimit)})`
                }
              </NeoButton>
            </div>
          )}
        </section>
      )}

      {filtered.length === 0 && (
        <div className="neo-card bg-white p-8 text-center text-sm font-semibold text-zinc-600">
          {t('codex.empty', undefined, locale)}
        </div>
      )}

      {/* Fiche molécule complète avec aperçu 3D + Infos académiques */}
      {selectedMol && (
        <ModalDialog
          open={Boolean(selectedMol)}
          onClose={() => setSelectedMol(null)}
          title={getMoleculeName(selectedMol, locale)}
          subtitle={`${locale === 'en' ? selectedMol.name_fr : selectedMol.name_en} · ${selectedMol.academic_info_json.chemical_family}`}
          maxWidthClass="max-w-xl"
        >
          <div className="space-y-3 sm:space-y-4">
            <MoleculeMiniPreview molecule={selectedMol} />

            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg border-2 border-zinc-900 bg-amber-100 px-2.5 py-1 text-base font-bold">
                  <FormattedFormula formula={selectedMol.formula} charge={selectedMol.charge} />
                </span>
                {selectedMol.is_ion && (
                  <span className="rounded-md border border-zinc-900 bg-sky-200 px-2 py-0.5 text-xs font-bold">
                    {selectedMol.charge > 0
                      ? t('discovery.cation', undefined, locale)
                      : t('discovery.anion', undefined, locale)}
                  </span>
                )}
                {selectedMol.has_ring && (
                  <span className="rounded-md border border-zinc-900 bg-violet-200 px-2 py-0.5 text-xs font-bold">
                    {t('discovery.cyclic', undefined, locale)}
                  </span>
                )}
              </div>
              <NeoButton
                variant="primary"
                size="sm"
                onClick={() => {
                  loadMoleculeInLab(selectedMol.id);
                  setSelectedMol(null);
                }}
                className="touch-target w-full sm:w-auto"
              >
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
                {t('codex.loadInLab', undefined, locale)}
              </NeoButton>
            </div>

            <p className="break-words rounded-xl border-2 border-zinc-900 bg-white p-3 text-xs leading-relaxed text-zinc-800 sm:p-3.5 sm:text-sm">
              {getMoleculeDescription(selectedMol, locale)}
            </p>

            {selectedMol.auto_unlock_isomers && selectedMol.auto_unlock_isomers.length > 0 && (
              <div className="rounded-xl border-2 border-zinc-900 bg-violet-50 p-3 text-xs">
                <p className="font-display font-bold text-violet-950">
                  {t('discovery.autoIsomersTitle', undefined, locale)}
                </p>
                <ul className="mt-1 space-y-1 text-zinc-800">
                  {selectedMol.auto_unlock_isomers.map((iso, i) => (
                    <li key={i}>
                      <strong>{iso.name_fr}</strong> — {iso.note_fr}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <AcademicInfoPanel key={selectedMol.id} info={selectedMol.academic_info_json} />
          </div>
        </ModalDialog>
      )}
    </div>
  );
}
