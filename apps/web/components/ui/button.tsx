import { clsx } from 'clsx';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

const variants = {
  primary: 'bg-brand-500 text-white hover:bg-brand-600',
  secondary: 'bg-surfaceAlt text-textPrimary hover:bg-slate-200',
  ghost: 'bg-transparent text-brand-600 hover:bg-blue-50',
  danger: 'bg-danger text-white hover:bg-red-700',
} as const;

export function Button(
  props: ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: keyof typeof variants;
    children: ReactNode;
  },
): ReactNode {
  const { variant = 'primary', className, children, ...rest } = props;
  return (
    <button
      className={clsx(
        'inline-flex h-10 items-center justify-center rounded-[10px] px-4 text-sm font-semibold shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
