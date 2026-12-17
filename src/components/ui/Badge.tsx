import type { ReactNode } from 'react';

const tones = {
  neutral: 'bg-surface-subtle text-on-surface',
  info: 'bg-sky-100 text-sky-900',
  success: 'bg-emerald-100 text-emerald-900',
  warning: 'bg-amber-100 text-amber-950',
  urgent: 'bg-orange-100 text-orange-950',
  danger: 'bg-red-100 text-red-900',
};

interface BadgeProps {
  children: ReactNode;
  tone?: keyof typeof tones;
}

export function Badge({ children, tone = 'neutral' }: BadgeProps) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}
