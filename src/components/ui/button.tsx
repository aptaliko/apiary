import type { ButtonHTMLAttributes } from 'react';

// Every button is at least 48 by 48 pixels: the owner taps with wet or dirty fingers.
type Variant = 'primary' | 'secondary';

const BASE = 'inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg px-5 text-lg font-semibold';
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-amber-700 text-white disabled:opacity-50',
  secondary: 'border border-stone-400 bg-white text-stone-900 disabled:opacity-50',
};

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button {...props} className={`${BASE} ${VARIANTS[variant]} ${className}`} />;
}
