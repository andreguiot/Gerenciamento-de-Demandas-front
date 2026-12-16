import type { ComponentPropsWithRef } from 'react';

const controlClass = 'min-h-11 w-full rounded-md border border-outline bg-white px-3 py-2 text-sm text-on-surface focus-visible:border-primary focus-visible:outline-primary disabled:cursor-not-allowed disabled:bg-surface-subtle aria-invalid:border-danger';

export function Input({ className, ...props }: ComponentPropsWithRef<'input'>) {
  return <input {...props} className={`${controlClass} ${className ?? ''}`} />;
}

export function Select({ className, ...props }: ComponentPropsWithRef<'select'>) {
  return <select {...props} className={`${controlClass} ${className ?? ''}`} />;
}

export function Textarea({ className, rows = 4, ...props }: ComponentPropsWithRef<'textarea'>) {
  return <textarea {...props} rows={rows} className={`${controlClass} ${className ?? ''}`} />;
}
