import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import type { AcademicInfo } from '../../types/chemistry';

interface AcademicInfoPanelProps {
  info: AcademicInfo;
  defaultOpen?: boolean;
}

export function AcademicInfoPanel({ info, defaultOpen = false }: AcademicInfoPanelProps) {
  useGameStore((s) => s.locale);
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="neo-btn w-full justify-between bg-sky-100 px-3.5 py-2 text-xs"
      >
        <span className="inline-flex items-center gap-2">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          {open ? t('discovery.hideAcademic') : t('discovery.academicToggle')}
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      {open && (
        <dl className="mt-2.5 grid grid-cols-1 gap-2 rounded-xl border-2 border-zinc-900 bg-white p-3.5 text-xs sm:grid-cols-2">
          <div>
            <dt className="font-bold text-zinc-500">{t('discovery.molarMass')}</dt>
            <dd className="font-mono font-bold text-zinc-900">{info.molar_mass} g/mol</dd>
          </div>
          <div>
            <dt className="font-bold text-zinc-500">{t('discovery.geometry')}</dt>
            <dd className="font-semibold text-zinc-900">{info.geometry}</dd>
          </div>
          <div>
            <dt className="font-bold text-zinc-500">{t('discovery.polarity')}</dt>
            <dd className="font-semibold text-zinc-900">{info.polarity}</dd>
          </div>
          <div>
            <dt className="font-bold text-zinc-500">{t('discovery.family')}</dt>
            <dd className="font-semibold text-zinc-900">{info.chemical_family}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-bold text-zinc-500">{t('discovery.bonds')}</dt>
            <dd className="font-semibold text-zinc-900">{info.bonds_summary}</dd>
          </div>
          {info.iupac_name && (
            <div className="sm:col-span-2">
              <dt className="font-bold text-zinc-500">{t('discovery.iupac')}</dt>
              <dd className="font-mono text-zinc-900">{info.iupac_name}</dd>
            </div>
          )}
          {info.pharma_note && (
            <div className="sm:col-span-2 rounded-lg border border-emerald-700 bg-emerald-50 p-2">
              <dt className="font-bold text-emerald-900">{t('discovery.pharmaNote')}</dt>
              <dd className="text-emerald-950">{info.pharma_note}</dd>
            </div>
          )}
        </dl>
      )}
    </div>
  );
}
