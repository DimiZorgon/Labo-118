import { useState } from 'react';
import { BookOpen, CalendarCheck, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { FormattedFormula } from '../../utils/formatFormula';
import { MoleculeMiniPreview } from '../lab3d/MoleculeMiniPreview';
import { ModalDialog } from '../ui/ModalDialog';
import { NeoButton } from '../ui/NeoButton';

export function DiscoveryModal() {
  const pending = useGameStore((s) => s.pendingDiscovery);
  const dismiss = useGameStore((s) => s.dismissDiscovery);
  const [showAcademic, setShowAcademic] = useState(false);

  const handleClose = () => {
    setShowAcademic(false);
    dismiss();
  };

  if (!pending) return null;

  const { molecule, isDailyChallenge, rewardNa } = pending;
  const info = molecule.academic_info_json;

  return (
    <ModalDialog
      open={Boolean(pending)}
      onClose={handleClose}
      title={isDailyChallenge ? t('discovery.dailyTitle') : t('discovery.newTitle')}
      subtitle={`${molecule.name_fr} · ${molecule.name_en}`}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        <MoleculeMiniPreview molecule={molecule} heightClass="h-52" />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-zinc-900">{molecule.name_fr}</h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-2">
              <span className="rounded-md border-2 border-zinc-900 bg-white px-2 py-0.5 text-sm font-bold">
                <FormattedFormula formula={molecule.formula} charge={molecule.charge} />
              </span>
              {molecule.is_ion && (
                <span className="rounded-md border border-zinc-900 bg-sky-200 px-2 py-0.5 text-xs font-bold">
                  {molecule.charge > 0 ? 'Cation' : 'Anion'}
                </span>
              )}
              {molecule.has_ring && (
                <span className="rounded-md border border-zinc-900 bg-violet-200 px-2 py-0.5 text-xs font-bold">
                  Cyclique
                </span>
              )}
              {molecule.isomer_group_key && (
                <span className="rounded-md border border-zinc-900 bg-amber-200 px-2 py-0.5 text-xs font-bold">
                  Isomère de constitution
                </span>
              )}
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-emerald-300 px-3 py-1.5 font-mono text-base font-extrabold shadow-[2px_2px_0px_#18181b]">
            {isDailyChallenge ? (
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
            <span>+{rewardNa} Nₐ</span>
          </div>
        </div>

        {/* Description vulgarisée & ludique par défaut */}
        <p className="rounded-xl border-2 border-zinc-900 bg-white p-3.5 text-sm leading-relaxed text-zinc-800">
          {molecule.fun_description_fr}
        </p>

        {/* Stéréoisomères / conformères débloqués automatiquement ensemble */}
        {molecule.auto_unlock_isomers && molecule.auto_unlock_isomers.length > 0 && (
          <div className="rounded-xl border-2 border-zinc-900 bg-violet-50 p-3">
            <p className="font-display text-xs font-bold uppercase tracking-wide text-violet-900">
              {t('discovery.autoIsomersTitle')}
            </p>
            <ul className="mt-1.5 space-y-1 text-xs text-zinc-800">
              {molecule.auto_unlock_isomers.map((iso, i) => (
                <li key={i}>
                  <strong>{iso.name_fr}</strong> — {iso.note_fr}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Bouton "+ Infos académiques" */}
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

        <div className="flex justify-end pt-1">
          <NeoButton variant="primary" onClick={handleClose} autoFocus>
            {t('discovery.continue')}
          </NeoButton>
        </div>
      </div>
    </ModalDialog>
  );
}
