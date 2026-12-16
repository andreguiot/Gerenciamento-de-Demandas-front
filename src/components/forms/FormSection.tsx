import type { FieldsetHTMLAttributes } from 'react';

interface FormSectionProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  legend: string;
}

export function FormSection({ legend, children, className, ...props }: FormSectionProps) {
  return (
    <fieldset {...props} className={`min-w-0 rounded-xl border border-outline bg-white p-4 ${className ?? ''}`}>
      <legend className="px-2 font-heading text-base font-bold">{legend}</legend>
      <div className="grid gap-4">{children}</div>
    </fieldset>
  );
}
