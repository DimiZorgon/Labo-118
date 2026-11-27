import { useRef, useState } from 'react';
import { Download, Globe, RotateCcw, Upload, Volume2, VolumeX } from 'lucide-react';
import { getTodayIsoDate } from '../../engine/progression';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { ModalDialog } from '../ui/ModalDialog';
import { NeoButton } from '../ui/NeoButton';

const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

export function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const locale = useGameStore((s) => s.locale);
  const setLocale = useGameStore((s) => s.setLocale);
  const difficultyMode = useGameStore((s) => s.difficultyMode);
  const setDifficultyMode = useGameStore((s) => s.setDifficultyMode);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const exportSaveData = useGameStore((s) => s.exportSaveData);
  const importSaveData = useGameStore((s) => s.importSaveData);
  const pushToast = useGameStore((s) => s.pushToast);
  const resetAllProgress = useGameStore((s) => s.resetAllProgress);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const handleExport = () => {
    setImportError(null);
    const json = exportSaveData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `labo-118-save-${getTodayIsoDate()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    pushToast({ title: t('settings.exportSuccess', undefined, locale), tone: 'info' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > MAX_IMPORT_BYTES) {
      setImportError(t('settings.importError', undefined, locale));
      return;
    }

    try {
      const text = await file.text();
      const res = importSaveData(text);
      if (!res.ok) {
        setImportError(res.error ?? t('settings.importError', undefined, locale));
      }
    } catch {
      setImportError(t('settings.importError', undefined, locale));
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={() => {
        setConfirmReset(false);
        setImportError(null);
        onClose();
      }}
      title={t('settings.title', undefined, locale)}
      subtitle={t('settings.subtitle', undefined, locale)}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4 sm:space-y-5">
        {/* Langue / Language */}
        <section aria-labelledby="settings-lang-heading" className="space-y-2">
          <h2
            id="settings-lang-heading"
            className="flex items-center gap-1.5 font-display text-sm font-bold text-zinc-900"
          >
            <Globe className="h-4 w-4 text-blue-600" aria-hidden="true" />
            <span>{t('settings.languageHeading', undefined, locale)}</span>
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={locale === 'fr'}
              onClick={() => setLocale('fr')}
              className="neo-btn touch-target py-2 text-xs"
            >
              <span>Français</span>
            </button>
            <button
              type="button"
              aria-pressed={locale === 'en'}
              onClick={() => setLocale('en')}
              className="neo-btn touch-target py-2 text-xs"
            >
              <span>English</span>
            </button>
          </div>
        </section>

        <hr className="pencil-divider" />

        {/* Mode de difficulté (modifiable à tout moment) */}
        <section aria-labelledby="settings-diff-heading" className="space-y-2">
          <h2 id="settings-diff-heading" className="font-display text-sm font-bold text-zinc-900">
            {t('settings.difficultyHeading', undefined, locale)}
          </h2>
          <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
            <button
              type="button"
              aria-pressed={difficultyMode === 'simplified'}
              onClick={() => setDifficultyMode('simplified')}
              className="neo-btn touch-target flex-col px-2 py-2.5 text-center text-xs leading-tight"
            >
              <span>{t('difficulty.simplified.name', undefined, locale)}</span>
            </button>
            <button
              type="button"
              aria-pressed={difficultyMode === 'strict'}
              onClick={() => setDifficultyMode('strict')}
              className="neo-btn touch-target flex-col px-2 py-2.5 text-center text-xs leading-tight"
            >
              <span>{t('difficulty.strict.name', undefined, locale)}</span>
            </button>
          </div>
        </section>

        <hr className="pencil-divider" />

        {/* Audio */}
        <section
          aria-labelledby="settings-audio-heading"
          className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3"
        >
          <div className="min-w-0 flex-1">
            <h2 id="settings-audio-heading" className="font-display text-sm font-bold text-zinc-900">
              {t('settings.audioHeading', undefined, locale)}
            </h2>
            <p className="text-xs text-zinc-600">{t('settings.audioDesc', undefined, locale)}</p>
          </div>
          <NeoButton size="sm" onClick={toggleMute} aria-pressed={muted} className="touch-target shrink-0">
            {muted ? (
              <>
                <VolumeX className="h-4 w-4" aria-hidden="true" />
                {t('settings.muted', undefined, locale)}
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                {t('settings.enabled', undefined, locale)}
              </>
            )}
          </NeoButton>
        </section>

        <hr className="pencil-divider" />

        {/* Import / Export des données du joueur */}
        <section aria-label="Import / Export" className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
            <NeoButton
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="touch-target w-full py-2"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              {t('settings.importBtn', undefined, locale)}
            </NeoButton>
            <NeoButton
              variant="primary"
              size="sm"
              onClick={handleExport}
              className="touch-target w-full py-2"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {t('settings.exportBtn', undefined, locale)}
            </NeoButton>
          </div>
          {importError && (
            <p
              role="alert"
              className="rounded-lg border-2 border-zinc-900 bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-900"
            >
              {importError}
            </p>
          )}
        </section>

        <hr className="pencil-divider" />

        {/* Réinitialisation sécurisée */}
        <section
          aria-labelledby="settings-reset-heading"
          className="flex flex-wrap items-center justify-between gap-2.5"
        >
          <div className="min-w-0 flex-1">
            <h2 id="settings-reset-heading" className="font-display text-sm font-bold text-rose-800">
              {t('settings.resetHeading', undefined, locale)}
            </h2>
            <p className="text-xs text-zinc-600">{t('settings.resetDesc', undefined, locale)}</p>
          </div>
          {!confirmReset ? (
            <NeoButton variant="rose" size="sm" onClick={() => setConfirmReset(true)} className="touch-target shrink-0">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t('settings.resetBtn', undefined, locale)}
            </NeoButton>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <NeoButton size="sm" onClick={() => setConfirmReset(false)} className="touch-target">
                {t('settings.cancel', undefined, locale)}
              </NeoButton>
              <NeoButton
                variant="rose"
                size="sm"
                onClick={() => {
                  resetAllProgress();
                  setConfirmReset(false);
                  onClose();
                }}
                className="touch-target"
              >
                {t('settings.confirmReset', undefined, locale)}
              </NeoButton>
            </div>
          )}
        </section>
      </div>
    </ModalDialog>
  );
}
