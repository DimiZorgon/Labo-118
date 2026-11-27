import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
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
        dialog.close();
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
      aria-labelledby={titleId}
      onClose={handleClose}
      onCancel={handleCancel}
      className={`neo-dialog ${maxWidthClass}`}
      {...dialogExtras}
    >
      <div className="flex items-start justify-between gap-3 border-b-2 border-zinc-900 bg-amber-100 px-5 py-3.5">
        <div className="min-w-0">
          <h1 id={titleId} className="font-display text-xl font-bold leading-tight text-zinc-900">
            {title}
          </h1>
          {subtitle && <p className="mt-0.5 text-xs font-medium text-zinc-700">{subtitle}</p>}
        </div>
        {dismissible && (
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={t('app.closeModal', undefined, locale)}
            className="neo-btn h-9 w-9 shrink-0 bg-white p-0 text-zinc-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="overflow-y-auto p-5">{children}</div>
    </dialog>
  );
}
