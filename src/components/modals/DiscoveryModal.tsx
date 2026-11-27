import { CalendarCheck, Sparkles } from 'lucide-react';
import { getMoleculeDescription, getMoleculeName, t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { FormattedFormula } from '../../utils/formatFormula';
import { MoleculeMiniPreview } from '../lab3d/MoleculeMiniPreview';
import { AcademicInfoPanel } from '../ui/AcademicInfoPanel';
import { ModalDialog } from '../ui/ModalDialog';
import { NeoButton } from '../ui/NeoButton';

export function DiscoveryModal() {
  const pending = useGameStore((s) => s.pendingDiscovery);
  const dismiss = useGameStore((s) => s.dismissDiscovery);
  const locale = useGameStore((s) => s.locale);

  if (!pending) return null;

  const { molecule, isDailyChallenge, rewardNa } = pending;
  const primaryName = getMoleculeName(molecule, locale);
  const secondaryName = locale === 'en' ? molecule.name_fr : molecule.name_en;

  return (
    <ModalDialog
      open={Boolean(pending)}
      onClose={dismiss}
      title={
        isDailyChallenge
          ? t('discovery.dailyTitle', undefined, locale)
          : t('discovery.newTitle', undefined, locale)
      }
      subtitle={`${primaryName} · ${secondaryName}`}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-3 sm:space-y-4">
        <MoleculeMiniPreview molecule={molecule} />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-bold text-zinc-900 break-words sm:text-2xl">
              {primaryName}
            </h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="rounded-md border-2 border-zinc-900 bg-white px-2 py-0.5 text-sm font-bold">
                <FormattedFormula formula={molecule.formula} charge={molecule.charge} />
              </span>
              {molecule.is_ion && (
                <span className="rounded-md border border-zinc-900 bg-sky-200 px-2 py-0.5 text-xs font-bold">
                  {molecule.charge > 0
                    ? t('discovery.cation', undefined, locale)
                    : t('discovery.anion', undefined, locale)}
                </span>
              )}
              {molecule.has_ring && (
                <span className="rounded-md border border-zinc-900 bg-violet-200 px-2 py-0.5 text-xs font-bold">
                  {t('discovery.cyclic', undefined, locale)}
                </span>
              )}
              {molecule.isomer_group_key && (
                <span className="rounded-md border border-zinc-900 bg-amber-200 px-2 py-0.5 text-xs font-bold">
                  {t('discovery.constitutionalIsomer', undefined, locale)}
                </span>
              )}
            </div>
          </div>

          <div className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border-2 border-zinc-900 bg-emerald-300 px-2.5 py-1 font-mono text-sm font-extrabold shadow-[2px_2px_0px_#18181b] sm:px-3 sm:py-1.5 sm:text-base">
            {isDailyChallenge ? (
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
            <span>+{rewardNa} Nₐ</span>
          </div>
        </div>

        {/* Description vulgarisée & ludique par défaut */}
        <p className="rounded-xl border-2 border-zinc-900 bg-white p-3 text-xs leading-relaxed text-zinc-800 break-words sm:p-3.5 sm:text-sm">
          {getMoleculeDescription(molecule, locale)}
        </p>

        {/* Stéréoisomères / conformères débloqués automatiquement ensemble */}
        {molecule.auto_unlock_isomers && molecule.auto_unlock_isomers.length > 0 && (
          <div className="rounded-xl border-2 border-zinc-900 bg-violet-50 p-3">
            <p className="font-display text-xs font-bold uppercase tracking-wide text-violet-900">
              {t('discovery.autoIsomersTitle', undefined, locale)}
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

        {/* Panneau "+ Infos académiques" partagé */}
        <AcademicInfoPanel key={molecule.id} info={molecule.academic_info_json} />

        <div className="flex justify-stretch pt-1 sm:justify-end">
          <NeoButton
            variant="primary"
            onClick={dismiss}
            autoFocus
            className="touch-target w-full sm:w-auto"
          >
            {t('discovery.continue', undefined, locale)}
          </NeoButton>
        </div>
      </div>
    </ModalDialog>
  );
}
