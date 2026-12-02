import { useEffect, useRef, type ReactNode } from 'react';

interface ToolbarProps {
  label: string;
  orientation?: 'horizontal' | 'vertical';
  controlsId?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Accessible Toolbar following modern-web-guidance `toolbar`:
 * - Uses role="toolbar", aria-label, and focusgroup="toolbar wrap [block]".
 * - Provides roving-tabindex keyboard fallback when native focusgroup is unsupported.
 */
export function Toolbar({
  label,
  orientation = 'horizontal',
  controlsId,
  className = '',
  children,
}: ToolbarProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    if ('focusGroup' in HTMLElement.prototype) return;

    const getItems = () =>
      Array.from(bar.querySelectorAll<HTMLButtonElement>('button:not([hidden])')).filter((button) => {
        if (button.closest('[hidden]')) return false;
        const style = getComputedStyle(button);
        return style.display !== 'none' && style.visibility !== 'hidden';
      });

    const initTabStops = () => {
      const items = getItems();
      if (items.length === 0) return;
      const activeIdx = items.findIndex((b) => b === document.activeElement);
      const zeroIdx = activeIdx >= 0 ? activeIdx : items.findIndex((b) => b.tabIndex === 0);
      const keepIdx = zeroIdx >= 0 ? zeroIdx : 0;
      items.forEach((b, idx) => {
        b.tabIndex = idx === keepIdx ? 0 : -1;
      });
    };

    let rafId: number | null = null;
    const scheduleInitTabStops = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        initTabStops();
      });
    };

    scheduleInitTabStops();

    const observer = new MutationObserver(scheduleInitTabStops);
    observer.observe(bar, { childList: true, subtree: true });
    window.addEventListener('resize', scheduleInitTabStops);

    const onFocusIn = (e: FocusEvent) => {
      const items = getItems();
      const target = e.target as HTMLButtonElement;
      if (items.includes(target)) {
        items.forEach((b) => {
          b.tabIndex = b === target ? 0 : -1;
        });
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const items = getItems();
      if (items.length === 0) return;
      const currentIdx = items.indexOf(document.activeElement as HTMLButtonElement);
      if (currentIdx === -1) return;

      const vertical = bar.getAttribute('aria-orientation') === 'vertical';
      const rtl = getComputedStyle(bar).direction === 'rtl';
      const steps: Record<string, number> = vertical
        ? { ArrowDown: 1, ArrowUp: -1 }
        : { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };

      let nextIdx: number | null = null;
      if (e.key in steps) {
        nextIdx = (currentIdx + steps[e.key] + items.length) % items.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = items.length - 1;
      }

      if (nextIdx !== null) {
        e.preventDefault();
        items[nextIdx].focus();
      }
    };

    bar.addEventListener('focusin', onFocusIn);
    bar.addEventListener('keydown', onKeyDown);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', scheduleInitTabStops);
      bar.removeEventListener('focusin', onFocusIn);
      bar.removeEventListener('keydown', onKeyDown);
    };
  }, [orientation]);

  const focusGroupAttr = {
    focusgroup: orientation === 'vertical' ? 'toolbar wrap block' : 'toolbar wrap',
  } as Record<string, string>;

  return (
    <div
      ref={ref}
      role="toolbar"
      aria-label={label}
      aria-orientation={orientation}
      aria-controls={controlsId}
      className={className}
      {...focusGroupAttr}
    >
      {children}
    </div>
  );
}
