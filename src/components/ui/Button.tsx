import type { ComponentPropsWithRef } from 'react';
import { Link } from 'react-router-dom';
import type { LinkProps } from 'react-router-dom';

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-container',
  secondary: 'border border-outline bg-white text-primary hover:bg-surface-subtle',
  danger: 'bg-danger text-white hover:bg-danger/85',
};

interface ButtonStyleProps {
  variant?: keyof typeof variants;
}

const baseClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors';

type ButtonProps = ComponentPropsWithRef<'button'> & ButtonStyleProps;

export function Button({ type = 'button', variant = 'primary', className, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`${baseClass} disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className ?? ''}`}
    />
  );
}

export function LinkButton({ variant = 'primary', className, ...props }: LinkProps & ButtonStyleProps) {
  return <Link {...props} className={`${baseClass} ${variants[variant]} ${className ?? ''}`} />;
}
