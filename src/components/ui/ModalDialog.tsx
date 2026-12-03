import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useViewport } from '../../hooks/useViewport';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  dismissible?: boolean;
  maxWidthClass?: string;
  children: ReactNode;
}

/**
 * Native <dialog> modal following modern-web-guidance `dialog` rules:
 * - Opened via showModal() (browser handles inert background, focus containment, Esc, focus return).
 * - No redundant role="dialog" or aria-modal.
 * - Uses closedby="any" + pointerdown/pointerup bounding-box fallback for Safari/older browsers.
 * - Level-1 heading <h1> inside modal referenced by aria-labelledby.
 */
export function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  dismissible = true,
  maxWidthClass = 'max-w-xl',
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const locale = useGameStore((s) => s.locale);
  const { isShortLandscape } = useViewport();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }, [open]);

  // Fallback for browsers without native `closedby="any"` (e.g., Safari):
  // Test pointer position against getBoundingClientRect() on BOTH pointerdown and pointerup
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !dismissible) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        if (typeof dialog.close === 'function') {
          dialog.close();
        } else {
          dialog.removeAttribute('open');
          onClose();
        }
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [dismissible]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    onClose();
  };

  const handleCancel = (e: React.SyntheticEvent<HTMLDialogElement>) => {
    if (!dismissible) {
      e.preventDefault();
    }
  };

  const dialogExtras = {
    closedby: dismissible ? 'any' : 'none',
  } as Record<string, string>;

  return (
    <dialog
      ref={dialogRef}
      data-open={open ? 'true' : 'false'}
      aria-labelledby={titleId}
      onClose={handleClose}
      onCancel={handleCancel}
      className={`neo-dialog w-[min(94vw,calc(100vw-1rem-var(--safe-left)-var(--safe-right)))] sm:w-[min(92vw,100%)] ${
        isShortLandscape
          ? 'max-h-[calc(94dvh-var(--safe-top)-var(--safe-bottom))]'
          : 'max-h-[calc(90dvh-var(--safe-top)-var(--safe-bottom))]'
      } ${maxWidthClass}`}
      {...dialogExtras}
    >
      <div
        className={`flex shrink-0 items-start justify-between gap-2.5 border-b-2 border-zinc-900 bg-amber-100 ${
          isShortLandscape ? 'px-3.5 py-2 sm:px-5 sm:py-2.5' : 'px-3.5 py-2.5 sm:px-5 sm:py-3.5'
        }`}
      >
        <div className="min-w-0 flex-1">
          <h1
            id={titleId}
            className={`font-display font-bold leading-tight text-zinc-900 break-words ${
              isShortLandscape ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
            }`}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="mt-0.5 break-words text-[11px] font-medium text-zinc-700 sm:text-xs">
              {subtitle}
            </p>
          )}
        </div>
        {dismissible && (
          <button
            type="button"
            onClick={() => {
              const dialog = dialogRef.current;
              if (!dialog) return;
              if (typeof dialog.close === 'function') {
                dialog.close();
              } else {
                dialog.removeAttribute('open');
                handleClose();
              }
            }}
            aria-label={t('app.closeModal', undefined, locale)}
            className="neo-btn touch-target h-11 w-11 shrink-0 bg-white p-0 text-zinc-900 sm:h-9 sm:w-9"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
      <div
        style={{ paddingBottom: 'calc(0.875rem + var(--safe-bottom))' }}
        className={`min-h-0 min-w-0 flex-auto overflow-x-hidden overflow-y-auto overscroll-contain ${
          isShortLandscape ? 'p-3 sm:p-4' : 'p-3.5 sm:p-5'
        }`}
      >
        {children}
      </div>
    </dialog>
  );
}
