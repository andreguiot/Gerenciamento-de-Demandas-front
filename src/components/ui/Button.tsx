import type { ComponentPropsWithRef } from 'react';

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-container',
  secondary: 'border border-outline bg-white text-primary hover:bg-surface-subtle',
  danger: 'bg-danger text-white hover:bg-danger/85',
};

interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: keyof typeof variants;
}

export function Button({ type = 'button', variant = 'primary', className, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className ?? ''}`}
    />
  );
}
