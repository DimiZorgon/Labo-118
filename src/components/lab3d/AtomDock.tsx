import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ATOM_BY_Z, FAMILY_COLORS } from '../../data/atoms';
import { getAtomName, t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import type { AtomElement, ElementFamily } from '../../types/chemistry';
import { getContrastTextColor } from '../../utils/colorContrast';

interface AtomDockProps {
  onDragAtomChange: (z: number | null) => void;
}

export function AtomDock({ onDragAtomChange }: AtomDockProps) {
  const unlockedAtoms = useGameStore((s) => s.unlockedAtoms);
  const selectedAtomZ = useGameStore((s) => s.selectedAtomZ);
  const activeTool = useGameStore((s) => s.activeTool);
  const locale = useGameStore((s) => s.locale);
  const setSelectedAtomZ = useGameStore((s) => s.setSelectedAtomZ);

  const [query, setQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState<number>(0);
  const [familyFilter, setFamilyFilter] = useState<ElementFamily | 'all'>('all');

  const unlockedList = useMemo(() => {
    const out: AtomElement[] = [];
    for (const z of unlockedAtoms) {
      const a = ATOM_BY_Z.get(z);
      if (a) out.push(a);
    }
    return out;
  }, [unlockedAtoms]);

  const availablePeriods = useMemo(
    () => Array.from(new Set(unlockedList.map((a) => a.period))).sort((a, b) => a - b),
    [unlockedList]
  );

  const availableFamilies = useMemo(
    () => Array.from(new Set(unlockedList.map((a) => a.family))),
    [unlockedList]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return unlockedList.filter((a) => {
      if (periodFilter > 0 && a.period !== periodFilter) return false;
      if (familyFilter !== 'all' && a.family !== familyFilter) return false;
      if (!q) return true;
      return (
        a.symbol.toLowerCase().includes(q) ||
        a.name_fr.toLowerCase().includes(q) ||
        a.name_en.toLowerCase().includes(q) ||
        String(a.atomic_number) === q
      );
    });
  }, [unlockedList, periodFilter, familyFilter, query]);

  return (
    <aside
      aria-label="Barre d’atomes débloqués"
      className="neo-card flex flex-col gap-2.5 bg-white/95 p-3 lg:h-full lg:w-64 lg:shrink-0"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-sm font-bold text-zinc-900">
          {t('lab.dock.title')} ({unlockedAtoms.length})
        </h2>
      </div>

      {/* Recherche rapide */}
      {unlockedAtoms.length > 5 && (
        <div className="relative">
          <label htmlFor="atom-dock-search" className="visually-hidden">
            Rechercher un atome débloqué
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500"
            aria-hidden="true"
          />
          <input
            id="atom-dock-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('lab.dock.searchPlaceholder')}
            className="w-full rounded-lg border-2 border-zinc-900 bg-amber-50/50 py-1.5 pr-2.5 pl-8 text-xs font-medium text-zinc-900 placeholder:text-zinc-500"
          />
        </div>
      )}

      {/* Filtres rapides par période */}
      {availablePeriods.length > 1 && (
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setPeriodFilter(0)}
            className={`rounded-md border-2 border-zinc-900 px-2 py-0.5 text-[11px] font-bold ${
              periodFilter === 0 ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-800'
            }`}
          >
            {t('lab.dock.allPeriods')}
          </button>
          {availablePeriods.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriodFilter(p)}
              className={`rounded-md border-2 border-zinc-900 px-2 py-0.5 font-mono text-[11px] font-bold ${
                periodFilter === p ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-800'
              }`}
            >
              P{p}
            </button>
          ))}
        </div>
      )}

      {/* Filtre par famille chimique */}
      {availableFamilies.length > 1 && (
        <div>
          <label htmlFor="atom-dock-family" className="visually-hidden">
            Filtrer par famille chimique
          </label>
          <select
            id="atom-dock-family"
            value={familyFilter}
            onChange={(e) => setFamilyFilter(e.target.value as ElementFamily | 'all')}
            className="w-full rounded-lg border-2 border-zinc-900 bg-white px-2 py-1 text-[11px] font-bold text-zinc-900"
          >
            <option value="all">{t('lab.dock.allFamilies')}</option>
            {availableFamilies.map((fam) => (
              <option key={fam} value={fam}>
                {t(`periodic.families.${fam}`)}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Liste / grille d'atomes */}
      <div className="flex gap-2 overflow-x-auto pb-1 lg:grid lg:flex-1 lg:grid-cols-3 lg:content-start lg:overflow-x-hidden lg:overflow-y-auto lg:pr-0.5">
        {filtered.length === 0 ? (
          <p className="col-span-3 py-4 text-center text-xs text-zinc-500">
            {t('lab.dock.empty')}
          </p>
        ) : (
          filtered.map((atom) => {
            const isSelected = activeTool === 'place' && selectedAtomZ === atom.atomic_number;
            const fam = FAMILY_COLORS[atom.family];
            return (
              <button
                key={atom.atomic_number}
                type="button"
                draggable={!atom.is_noble_gas}
                onDragStart={(e) => {
                  if (atom.is_noble_gas) {
                    e.preventDefault();
                    return;
                  }
                  e.dataTransfer.setData('application/x-labo118-atom', String(atom.atomic_number));
                  e.dataTransfer.effectAllowed = 'copy';
                  setSelectedAtomZ(atom.atomic_number);
                  onDragAtomChange(atom.atomic_number);
                }}
                onDragEnd={() => onDragAtomChange(null)}
                onClick={() => setSelectedAtomZ(atom.atomic_number)}
                aria-pressed={isSelected}
                aria-label={`${getAtomName(atom, locale)} (${atom.symbol}), Z=${atom.atomic_number}`}
                title={`${getAtomName(atom, locale)} (Z=${atom.atomic_number})`}
                style={{
                  backgroundColor: isSelected ? '#18181b' : fam.bg,
                  color: isSelected ? '#ffffff' : '#18181b',
                }}
                className={`relative flex min-w-[4.25rem] shrink-0 flex-col items-center justify-center rounded-xl border-2 border-zinc-900 p-2 transition-transform ${
                  isSelected
                    ? 'translate-x-[1px] translate-y-[1px] shadow-[1px_1px_0px_#52525b]'
                    : 'shadow-[2px_2px_0px_#18181b] hover:-translate-y-0.5'
                } ${atom.is_noble_gas ? 'opacity-70' : 'cursor-grab active:cursor-grabbing'}`}
              >
                <span className="absolute top-1 left-1.5 font-mono text-[9px] font-bold opacity-75">
                  {atom.atomic_number}
                </span>
                <span
                  className="mb-0.5 mt-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-zinc-900 font-display text-xs font-bold shadow-xs"
                  style={{
                    backgroundColor: atom.cpk_color,
                    color: getContrastTextColor(atom.cpk_color),
                  }}
                >
                  {atom.symbol}
                </span>
                <span className="max-w-full truncate text-[10px] font-bold leading-tight">
                  {getAtomName(atom, locale)}
                </span>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
