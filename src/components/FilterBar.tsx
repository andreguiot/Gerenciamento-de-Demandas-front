import { Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { Input } from './ui/Controls';

interface FilterBarProps {
  label: string;
  search: {
    label: string;
    value: string;
    onChange: (value: string) => void;
  };
  children?: ReactNode;
  summary?: ReactNode;
}

export function FilterBar({ label, search, children, summary }: FilterBarProps) {
  return (
    <section aria-label={label} className="flex flex-wrap items-center gap-3">
      <div className="relative w-full sm:w-auto sm:min-w-56 sm:flex-1">
        <Search size={18} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-on-surface-muted" />
        <Input
          aria-label={search.label}
          placeholder={search.label}
          type="search"
          value={search.value}
          onChange={(event) => search.onChange(event.target.value)}
          className="pl-10"
        />
      </div>
      {children && <div className="flex min-w-0 basis-full flex-wrap gap-2 lg:flex-1 lg:basis-auto">{children}</div>}
      {summary && <div className="shrink-0">{summary}</div>}
    </section>
  );
}
