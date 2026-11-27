import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'default' | 'primary' | 'amber' | 'emerald' | 'rose' | 'violet';

const VARIANT_CLASSES: Record<Variant, string> = {
  default: 'bg-white text-zinc-900',
  primary: 'bg-blue-500 text-white',
  amber: 'bg-amber-300 text-zinc-900',
  emerald: 'bg-emerald-300 text-zinc-900',
  rose: 'bg-rose-300 text-zinc-900',
  violet: 'bg-violet-300 text-zinc-900',
};

interface NeoButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

export function NeoButton({
  variant = 'default',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}: NeoButtonProps) {
  const sizeClass =
    size === 'sm'
      ? 'px-2.5 py-1 text-xs'
      : size === 'lg'
        ? 'px-5 py-2.5 text-base'
        : 'px-3.5 py-1.5 text-sm';

  return (
    <button
      type={type}
      className={`neo-btn ${VARIANT_CLASSES[variant]} ${sizeClass} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
