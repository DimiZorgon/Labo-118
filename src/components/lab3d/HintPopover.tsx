import { useEffect, useState } from 'react';
import { Lightbulb, RefreshCw, Sparkles } from 'lucide-react';
import { MOLECULES } from '../../data/molecules';
import { buildHintTiers, getFreeHintRemainingMs } from '../../engine/progression';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { ModalDialog } from '../ui/ModalDialog';
import { NeoButton } from '../ui/NeoButton';

function formatMs(ms: number): string {
  const secs = Math.ceil(ms / 1000);
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function HintPopover({ open, onClose }: { open: boolean; onClose: () => void }) {
  const activeHint = useGameStore((s) => s.activeHint);
  const naBalance = useGameStore((s) => s.naBalance);
  const lastFreeHintAt = useGameStore((s) => s.lastFreeHintAt);
  const unlockedAtoms = useGameStore((s) => s.unlockedAtoms);
  const locale = useGameStore((s) => s.locale);
  const ensureHintTarget = useGameStore((s) => s.ensureHintTarget);
  const unlockNextHintTier = useGameStore((s) => s.unlockNextHintTier);
  const setSelectedAtomZ = useGameStore((s) => s.setSelectedAtomZ);

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!open) return;
    ensureHintTarget(false);
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [open, ensureHintTarget]);

  const remainingMs = getFreeHintRemainingMs(lastFreeHintAt, now);
  const freeReady = remainingMs === 0;
  const tiers = activeHint ? buildHintTiers(activeHint.targetMoleculeId, MOLECULES, locale) : [];
  const nextTier = activeHint && activeHint.unlockedLevel < 3 ? tiers[activeHint.unlockedLevel] : null;

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={t('hints.title', undefined, locale)}
      subtitle={t('hints.subtitle', undefined, locale)}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-3 sm:space-y-4">
        {/* Jauge d'indice gratuit & Solde Nₐ */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-zinc-900 bg-white px-3 py-2 text-xs font-bold sm:px-3.5 sm:py-2.5">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-emerald-700">
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="break-words">
              {freeReady
                ? t('hints.freeReady', undefined, locale)
                : t('hints.freeCooldown', { time: formatMs(remainingMs) }, locale)}
            </span>
          </span>
          <span className="shrink-0 rounded-md border border-zinc-900 bg-amber-200 px-2 py-0.5 font-mono">
            {t('hints.balance', { count: naBalance }, locale)}
          </span>
        </div>

        {!activeHint || tiers.length === 0 ? (
          <div className="neo-card-sm bg-emerald-50 p-3.5 text-xs font-medium text-emerald-950 sm:p-4 sm:text-sm">
            {t('hints.noneAvailable', undefined, locale)}
          </div>
        ) : (
          <>
            <div className="space-y-2 sm:space-y-2.5">
              {tiers.map((tier) => {
                const unlocked = activeHint.unlockedLevel >= tier.level;
                return (
                  <div
                    key={tier.level}
                    className={`rounded-xl border-2 border-zinc-900 p-3 sm:p-3.5 ${
                      unlocked ? 'bg-amber-50' : 'bg-zinc-100/80'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="min-w-0 font-display text-sm font-bold text-zinc-900">
                        {t('hints.levelLabel', { level: tier.level, label: tier.label }, locale)}
                      </span>
                      <span className="shrink-0 rounded border border-zinc-900 bg-white px-1.5 py-0.5 font-mono text-[11px] font-bold">
                        {unlocked ? t('hints.unlocked', undefined, locale) : `${tier.cost} Nₐ`}
                      </span>
                    </div>
                    <p className="mt-1.5 break-words text-xs leading-relaxed text-zinc-800 sm:text-sm">
                      {unlocked ? (
                        tier.content
                      ) : (
                        <span className="italic text-zinc-600">
                          {t('hints.lockedPrompt', undefined, locale)}
                        </span>
                      )}
                    </p>
                    {unlocked &&
                      tier.startAtomZ !== undefined &&
                      tier.startAtomSymbol &&
                      unlockedAtoms.includes(tier.startAtomZ) && (
                        <div className="mt-2">
                          <NeoButton
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              setSelectedAtomZ(tier.startAtomZ!);
                              onClose();
                            }}
                            className="touch-target w-full sm:w-auto"
                          >
                            {t('hints.selectInLab', { symbol: tier.startAtomSymbol }, locale)}
                          </NeoButton>
                        </div>
                      )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <NeoButton
                size="sm"
                onClick={() => ensureHintTarget(true)}
                title={t('hints.newTargetTitle', undefined, locale)}
                className="touch-target w-full sm:w-auto"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                {t('hints.newTarget', undefined, locale)}
              </NeoButton>

              {nextTier && (
                <div className="flex flex-col gap-2 min-[380px]:flex-row min-[380px]:flex-wrap min-[380px]:items-center">
                  {freeReady && (
                    <NeoButton
                      variant="emerald"
                      size="sm"
                      onClick={() => unlockNextHintTier(true)}
                      className="touch-target w-full min-[380px]:w-auto"
                    >
                      <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('hints.useFree', undefined, locale)}
                    </NeoButton>
                  )}
                  <NeoButton
                    variant="amber"
                    size="sm"
                    disabled={naBalance < nextTier.cost}
                    onClick={() => unlockNextHintTier(false)}
                    className="touch-target w-full min-[380px]:w-auto"
                  >
                    {naBalance < nextTier.cost
                      ? t('hints.notEnoughNa', undefined, locale)
                      : t('hints.buy', { cost: nextTier.cost }, locale)}
                  </NeoButton>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </ModalDialog>
  );
}
