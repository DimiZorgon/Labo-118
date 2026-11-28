import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronUp, Search, X } from 'lucide-react';
import { ATOM_BY_Z, FAMILY_COLORS } from '../../data/atoms';
import { useViewport } from '../../hooks/useViewport';
import { getAtomName, t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import type { AtomElement, ElementFamily } from '../../types/chemistry';
import { getContrastTextColor } from '../../utils/colorContrast';

interface AtomDockProps {
  onDragAtomChange: (z: number | null) => void;
}

const PRIORITY_QUICK_ATOMS = [1, 6, 7, 8, 16, 15, 17, 9, 11, 12, 19, 20];

export function AtomDock({ onDragAtomChange }: AtomDockProps) {
  const unlockedAtoms = useGameStore((s) => s.unlockedAtoms);
  const selectedAtomZ = useGameStore((s) => s.selectedAtomZ);
  const activeTool = useGameStore((s) => s.activeTool);
  const locale = useGameStore((s) => s.locale);
  const setSelectedAtomZ = useGameStore((s) => s.setSelectedAtomZ);

  const { isCompactLab, isShortLandscape, width } = useViewport();

  const [query, setQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState<number>(0);
  const [familyFilter, setFamilyFilter] = useState<ElementFamily | 'all'>('all');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const triggerBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isCompactLab && isDrawerOpen) {
      setIsDrawerOpen(false);
    }
  }, [isCompactLab, isDrawerOpen]);

  useEffect(() => {
    if (!isDrawerOpen) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDrawerOpen(false);
        triggerBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen]);

  const unlockedList = useMemo(() => {
    const out: AtomElement[] = [];
    for (const z of unlockedAtoms) {
      const a = ATOM_BY_Z.get(z);
      if (a) out.push(a);
    }
    return out;
  }, [unlockedAtoms]);

  const quickAtoms = useMemo(() => {
    const unlockedSet = new Set(unlockedAtoms);
    const chosen: number[] = [];
    for (const z of PRIORITY_QUICK_ATOMS) {
      if (unlockedSet.has(z) && !chosen.includes(z)) {
        chosen.push(z);
      }
      if (chosen.length >= 6) break;
    }
    for (const z of unlockedAtoms) {
      if (chosen.length >= 6) break;
      if (!chosen.includes(z)) chosen.push(z);
    }
    if (unlockedSet.has(selectedAtomZ) && !chosen.includes(selectedAtomZ)) {
      if (chosen.length >= 6) {
        chosen[chosen.length - 1] = selectedAtomZ;
      } else {
        chosen.push(selectedAtomZ);
      }
    }
    return chosen
      .map((z) => ATOM_BY_Z.get(z))
      .filter((a): a is AtomElement => Boolean(a));
  }, [unlockedAtoms, selectedAtomZ]);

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

  const renderAtomCard = (atom: AtomElement, closeOnSelect: boolean) => {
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
        onClick={() => {
          setSelectedAtomZ(atom.atomic_number);
          if (closeOnSelect) {
            setIsDrawerOpen(false);
          }
        }}
        aria-pressed={isSelected}
        aria-label={`${getAtomName(atom, locale)} (${atom.symbol}), Z=${atom.atomic_number}`}
        title={`${getAtomName(atom, locale)} (Z=${atom.atomic_number})`}
        style={{
          backgroundColor: isSelected ? '#18181b' : fam.bg,
          color: isSelected ? '#ffffff' : '#18181b',
        }}
        className={`touch-target relative flex min-w-[4.25rem] shrink-0 flex-col items-center justify-center rounded-xl border-2 border-zinc-900 p-2 transition-transform ${
          isSelected
            ? 'translate-x-[1px] translate-y-[1px] shadow-[1px_1px_0px_#52525b]'
            : 'shadow-[2px_2px_0px_#18181b] [@media(hover:hover)]:hover:-translate-y-0.5'
        } ${atom.is_noble_gas ? 'opacity-70' : 'cursor-grab active:cursor-grabbing'}`}
      >
        <span className="absolute top-1 left-1.5 font-mono text-[9px] font-bold opacity-75">
          {atom.atomic_number}
        </span>
        <span
          className="mt-1 mb-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-zinc-900 font-display text-xs font-bold shadow-xs"
          style={{
            backgroundColor: atom.cpk_color,
            color: getContrastTextColor(atom.cpk_color),
          }}
        >
          {atom.symbol}
        </span>
        <span className="max-w-full truncate text-[10px] leading-tight font-bold">
          {getAtomName(atom, locale)}
        </span>
      </button>
    );
  };

  if (isCompactLab) {
    const selectedAtom = ATOM_BY_Z.get(selectedAtomZ) ?? unlockedList[0];

    return (
      <>
        <aside
          aria-label={t('lab.dock.title', undefined, locale)}
          className={`neo-card flex shrink-0 items-center justify-between bg-white/95 ${
            isShortLandscape || width < 360 ? 'gap-1 px-1.5 py-1' : 'gap-1.5 px-2 py-1'
          }`}
        >
          {/* Accès rapide aux atomes fréquents + atome actif */}
          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-0.5">
            {quickAtoms.map((atom) => {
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
                  className={`touch-target flex shrink-0 items-center gap-1 rounded-lg border-2 border-zinc-900 px-2 py-1 text-xs font-bold transition-transform ${
                    isSelected
                      ? 'translate-x-[1px] translate-y-[1px] shadow-[1px_1px_0px_#52525b]'
                      : 'shadow-[2px_2px_0px_#18181b]'
                  } ${atom.is_noble_gas ? 'opacity-70' : ''}`}
                >
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-zinc-900 font-display text-[11px] font-bold"
                    style={{
                      backgroundColor: atom.cpk_color,
                      color: getContrastTextColor(atom.cpk_color),
                    }}
                  >
                    {atom.symbol}
                  </span>
                  {width >= 480 && (
                    <span className="max-w-[4.5rem] truncate text-[11px] font-bold">
                      {getAtomName(atom, locale)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bouton d'ouverture du tiroir complet d'atomes */}
          <button
            ref={triggerBtnRef}
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-expanded={isDrawerOpen}
            aria-haspopup="dialog"
            aria-label={`${t('lab.dock.title', undefined, locale)} (${unlockedAtoms.length}) — ${
              selectedAtom ? t('lab.dock.activeAtom', { symbol: selectedAtom.symbol }, locale) : ''
            }`}
            className="neo-btn shrink-0 bg-amber-200 px-2 py-1 text-xs whitespace-nowrap"
          >
            <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            {width >= 360 && <span>{t('lab.dock.openPicker', undefined, locale)}</span>}
            <span className="font-mono text-[11px]">({unlockedAtoms.length})</span>
          </button>
        </aside>

        {/* Tiroir / bottom-sheet complet sur téléphone et tablette */}
        {isDrawerOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-900/45 p-0 backdrop-blur-[1px] sm:items-center sm:p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setIsDrawerOpen(false);
                triggerBtnRef.current?.focus();
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={t('lab.dock.title', undefined, locale)}
              className={`neo-card flex w-full max-w-xl flex-col gap-2.5 rounded-t-2xl rounded-b-none bg-white p-3 pb-[max(0.75rem,var(--safe-bottom))] sm:rounded-xl sm:pb-3 ${
                isShortLandscape ? 'max-h-[88dvh]' : 'max-h-[min(78dvh,34rem)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-zinc-900">
                  {t('lab.dock.title', undefined, locale)} ({unlockedAtoms.length})
                </h2>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => {
                    setIsDrawerOpen(false);
                    triggerBtnRef.current?.focus();
                  }}
                  aria-label={t('lab.dock.closePicker', undefined, locale)}
                  className="neo-btn bg-white px-2 py-1 text-xs"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {unlockedAtoms.length > 5 && (
                <div className="relative">
                  <label htmlFor="atom-dock-search-mobile" className="visually-hidden">
                    {t('lab.dock.searchPlaceholder', undefined, locale)}
                  </label>
                  <Search
                    className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-zinc-500"
                    aria-hidden="true"
                  />
                  <input
                    id="atom-dock-search-mobile"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('lab.dock.searchPlaceholder', undefined, locale)}
                    className="w-full rounded-lg border-2 border-zinc-900 bg-amber-50/50 py-2 pr-3 pl-9 text-base font-medium text-zinc-900 placeholder:text-zinc-500 sm:text-xs"
                  />
                </div>
              )}

              {availablePeriods.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPeriodFilter(0)}
                    className={`touch-target rounded-md border-2 border-zinc-900 px-2.5 py-1 text-xs font-bold ${
                      periodFilter === 0 ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-800'
                    }`}
                  >
                    {t('lab.dock.allPeriods', undefined, locale)}
                  </button>
                  {availablePeriods.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPeriodFilter(p)}
                      className={`touch-target rounded-md border-2 border-zinc-900 px-2.5 py-1 font-mono text-xs font-bold ${
                        periodFilter === p ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-800'
                      }`}
                    >
                      P{p}
                    </button>
                  ))}
                </div>
              )}

              {availableFamilies.length > 1 && (
                <div>
                  <label htmlFor="atom-dock-family-mobile" className="visually-hidden">
                    {t('lab.dock.allFamilies', undefined, locale)}
                  </label>
                  <select
                    id="atom-dock-family-mobile"
                    value={familyFilter}
                    onChange={(e) => setFamilyFilter(e.target.value as ElementFamily | 'all')}
                    className="min-h-[44px] w-full rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-1.5 text-base font-bold text-zinc-900 sm:min-h-0 sm:text-xs"
                  >
                    <option value="all">{t('lab.dock.allFamilies', undefined, locale)}</option>
                    {availableFamilies.map((fam) => (
                      <option key={fam} value={fam}>
                        {t(`periodic.families.${fam}`, undefined, locale)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid flex-1 grid-cols-3 content-start gap-2 overflow-y-auto pr-0.5 sm:grid-cols-4">
                {filtered.length === 0 ? (
                  <p className="col-span-full py-4 text-center text-xs text-zinc-500">
                    {t('lab.dock.empty', undefined, locale)}
                  </p>
                ) : (
                  filtered.map((atom) => renderAtomCard(atom, true))
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <aside
      aria-label="Barre d’atomes débloqués"
      className="neo-card flex h-full w-64 shrink-0 flex-col gap-2.5 bg-white/95 p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-sm font-bold text-zinc-900">
          {t('lab.dock.title', undefined, locale)} ({unlockedAtoms.length})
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
            placeholder={t('lab.dock.searchPlaceholder', undefined, locale)}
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
            {t('lab.dock.allPeriods', undefined, locale)}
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
            <option value="all">{t('lab.dock.allFamilies', undefined, locale)}</option>
            {availableFamilies.map((fam) => (
              <option key={fam} value={fam}>
                {t(`periodic.families.${fam}`, undefined, locale)}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Liste / grille d'atomes */}
      <div className="grid flex-1 grid-cols-3 content-start gap-2 overflow-x-hidden overflow-y-auto pr-0.5 pb-1">
        {filtered.length === 0 ? (
          <p className="col-span-3 py-4 text-center text-xs text-zinc-500">
            {t('lab.dock.empty', undefined, locale)}
          </p>
        ) : (
          filtered.map((atom) => renderAtomCard(atom, false))
        )}
      </div>
    </aside>
  );
}
