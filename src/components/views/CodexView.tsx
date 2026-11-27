import { useMemo, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, FlaskConical, Lock, Search } from 'lucide-react';
import { ATOM_BY_Z } from '../../data/atoms';
import { MOLECULES } from '../../data/molecules';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import type { MoleculeDefinition } from '../../types/chemistry';
import { FormattedFormula } from '../../utils/formatFormula';
import { MoleculeMiniPreview } from '../lab3d/MoleculeMiniPreview';
import { ModalDialog } from '../ui/ModalDialog';
import { NeoButton } from '../ui/NeoButton';

type CodexFilter = 'all' | 'discovered' | 'ions' | 'isomers' | 'rings';

export function CodexView() {
  const discoveredMolecules = useGameStore((s) => s.discoveredMolecules);
  const unlockedAtoms = useGameStore((s) => s.unlockedAtoms);
  const loadMoleculeInLab = useGameStore((s) => s.loadMoleculeInLab);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CodexFilter>('all');
  const [atomFilterZ, setAtomFilterZ] = useState<number>(0);
  const [selectedMol, setSelectedMol] = useState<MoleculeDefinition | null>(null);
  const [showAcademic, setShowAcademic] = useState(false);

  const discoveredSet = useMemo(() => new Set(Object.keys(discoveredMolecules)), [discoveredMolecules]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MOLECULES.filter((m) => {
      const isFound = discoveredSet.has(m.id);
      if (filter === 'discovered' && !isFound) return false;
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
  }, [query, filter, atomFilterZ, discoveredSet]);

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
          setShowAcademic(false);
          setSelectedMol(mol);
        }}
        className={`flex flex-col justify-between rounded-xl border-2 border-zinc-900 p-3.5 text-left transition-transform ${
          found
            ? 'bg-white shadow-[3px_3px_0px_#18181b] hover:-translate-y-0.5 cursor-pointer'
            : 'bg-zinc-100/80 text-zinc-500 cursor-not-allowed'
        }`}
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <span className="font-display text-base font-bold leading-snug text-zinc-900">
              {found ? mol.name_fr : '???'}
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
              ? mol.fun_description_fr
              : `${t('codex.undiscovered')} · Période ${mol.min_period_required}+ (${mol.atom_count} atomes)`}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
          <span className="rounded border border-zinc-900 bg-zinc-50 px-1.5 py-0.5 font-mono">
            P{mol.min_period_required}
          </span>
          {mol.is_ion && (
            <span className="rounded border border-zinc-900 bg-sky-200 px-1.5 py-0.5">Ion</span>
          )}
          {mol.has_ring && (
            <span className="rounded border border-zinc-900 bg-violet-200 px-1.5 py-0.5">Cycle</span>
          )}
          {found && mol.auto_unlock_isomers && (
            <span className="rounded border border-zinc-900 bg-emerald-200 px-1.5 py-0.5">
              +Stéréoisomères
            </span>
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
            {t('codex.title')}
          </h1>
          <p className="text-sm font-semibold text-zinc-700">
            {discoveredSet.size} / {MOLECULES.length} molécules découvertes · Les familles
            d’isomères de constitution sont regroupées en accordéons.
          </p>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="neo-card flex flex-wrap items-center gap-2.5 bg-white p-3.5">
        <div className="relative min-w-[220px] flex-1">
          <label htmlFor="codex-search" className="visually-hidden">
            Rechercher une molécule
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
            placeholder={t('codex.searchPlaceholder')}
            className="w-full rounded-lg border-2 border-zinc-900 bg-amber-50/40 py-2 pr-3 pl-9 text-sm font-medium"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', t('codex.filterAll')],
              ['discovered', t('codex.filterDiscovered')],
              ['isomers', t('codex.filterIsomers')],
              ['ions', t('codex.filterIons')],
              ['rings', t('codex.filterRings')],
            ] as [CodexFilter, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className="neo-btn px-2.5 py-1.5 text-xs"
            >
              {label}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="codex-atom-filter" className="visually-hidden">
            Filtrer par atome
          </label>
          <select
            id="codex-atom-filter"
            value={atomFilterZ}
            onChange={(e) => setAtomFilterZ(Number(e.target.value))}
            className="rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-2 text-xs font-bold"
          >
            <option value={0}>Tous les atomes</option>
            {unlockedAtoms.map((z) => {
              const a = ATOM_BY_Z.get(z);
              if (!a || a.is_noble_gas) return null;
              return (
                <option key={z} value={z}>
                  Contient {a.symbol} ({a.name_fr})
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Familles d'isomères regroupées en accordéons natifs <details>/<summary> */}
      {isomerGroups.length > 0 && (
        <section aria-labelledby="codex-isomers-heading" className="space-y-3">
          <h2 id="codex-isomers-heading" className="font-display text-lg font-bold text-zinc-900">
            Familles d’isomères de constitution ({isomerGroups.length})
          </h2>
          <div className="space-y-3">
            {isomerGroups.map(([formulaKey, items]) => {
              const foundCount = items.filter((m) => discoveredSet.has(m.id)).length;
              return (
                <details
                  key={formulaKey}
                  className="neo-accordion"
                  open={foundCount > 0}
                >
                  {/* Pas de heading dans <summary> (modern-web-guidance: accordion) */}
                  <summary>
                    <span className="flex flex-1 flex-wrap items-center justify-between gap-2 text-sm">
                      <span>
                        Famille d’isomères{' '}
                        <FormattedFormula
                          formula={formulaKey}
                          charge={items[0]?.charge}
                          className="ml-1 rounded border border-zinc-900 bg-white px-1.5 py-0.5"
                        />
                      </span>
                      <span className="rounded-md border border-zinc-900 bg-white px-2 py-0.5 font-mono text-xs">
                        {foundCount} / {items.length} découvert(s)
                      </span>
                    </span>
                  </summary>
                  <div className="grid grid-cols-1 gap-3 p-3.5 sm:grid-cols-2 lg:grid-cols-3">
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
            Molécules ({standalones.length})
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {standalones.map(renderMoleculeCard)}
          </div>
        </section>
      )}

      {filtered.length === 0 && (
        <div className="neo-card bg-white p-8 text-center text-sm font-semibold text-zinc-600">
          Aucune molécule ne correspond à vos filtres actuels.
        </div>
      )}

      {/* Fiche molécule complète avec aperçu 3D + Infos académiques */}
      {selectedMol && (
        <ModalDialog
          open={Boolean(selectedMol)}
          onClose={() => setSelectedMol(null)}
          title={selectedMol.name_fr}
          subtitle={`${selectedMol.name_en} · ${selectedMol.academic_info_json.chemical_family}`}
          maxWidthClass="max-w-xl"
        >
          <div className="space-y-4">
            <MoleculeMiniPreview molecule={selectedMol} heightClass="h-52" />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg border-2 border-zinc-900 bg-amber-100 px-2.5 py-1 text-base font-bold">
                  <FormattedFormula formula={selectedMol.formula} charge={selectedMol.charge} />
                </span>
                {selectedMol.is_ion && (
                  <span className="rounded-md border border-zinc-900 bg-sky-200 px-2 py-0.5 text-xs font-bold">
                    {selectedMol.charge > 0 ? 'Cation' : 'Anion'}
                  </span>
                )}
                {selectedMol.has_ring && (
                  <span className="rounded-md border border-zinc-900 bg-violet-200 px-2 py-0.5 text-xs font-bold">
                    Molécule cyclique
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
              >
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
                {t('codex.loadInLab')}
              </NeoButton>
            </div>

            <p className="rounded-xl border-2 border-zinc-900 bg-white p-3.5 text-sm leading-relaxed text-zinc-800">
              {selectedMol.fun_description_fr}
            </p>

            {selectedMol.auto_unlock_isomers && selectedMol.auto_unlock_isomers.length > 0 && (
              <div className="rounded-xl border-2 border-zinc-900 bg-violet-50 p-3 text-xs">
                <p className="font-display font-bold text-violet-950">
                  Stéréoisomères / conformères associés :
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

            <div>
              <button
                type="button"
                aria-expanded={showAcademic}
                onClick={() => setShowAcademic((v) => !v)}
                className="neo-btn w-full justify-between bg-sky-100 px-3.5 py-2 text-xs"
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  {showAcademic ? t('discovery.hideAcademic') : t('discovery.academicToggle')}
                </span>
                {showAcademic ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              {showAcademic && (
                <dl className="mt-2.5 grid grid-cols-1 gap-2 rounded-xl border-2 border-zinc-900 bg-white p-3.5 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="font-bold text-zinc-500">{t('discovery.molarMass')}</dt>
                    <dd className="font-mono font-bold">
                      {selectedMol.academic_info_json.molar_mass} g/mol
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold text-zinc-500">{t('discovery.geometry')}</dt>
                    <dd className="font-semibold">{selectedMol.academic_info_json.geometry}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-zinc-500">{t('discovery.polarity')}</dt>
                    <dd className="font-semibold">{selectedMol.academic_info_json.polarity}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-zinc-500">{t('discovery.family')}</dt>
                    <dd className="font-semibold">
                      {selectedMol.academic_info_json.chemical_family}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-bold text-zinc-500">{t('discovery.bonds')}</dt>
                    <dd className="font-semibold">
                      {selectedMol.academic_info_json.bonds_summary}
                    </dd>
                  </div>
                  {selectedMol.academic_info_json.iupac_name && (
                    <div className="sm:col-span-2">
                      <dt className="font-bold text-zinc-500">{t('discovery.iupac')}</dt>
                      <dd className="font-mono">{selectedMol.academic_info_json.iupac_name}</dd>
                    </div>
                  )}
                  {selectedMol.academic_info_json.pharma_note && (
                    <div className="sm:col-span-2 rounded-lg border border-emerald-700 bg-emerald-50 p-2">
                      <dt className="font-bold text-emerald-900">{t('discovery.pharmaNote')}</dt>
                      <dd className="text-emerald-950">
                        {selectedMol.academic_info_json.pharma_note}
                      </dd>
                    </div>
                  )}
                </dl>
              )}
            </div>
          </div>
        </ModalDialog>
      )}
    </div>
  );
}
