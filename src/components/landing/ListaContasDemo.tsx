import { ArrowUpRight } from 'lucide-react';
import { contasDemo } from '../../data/contasDemo';

interface ListaContasDemoProps {
  emailSelecionado: string | null;
  disabled: boolean;
  selecionar: (email: string) => void;
}

export function ListaContasDemo({ emailSelecionado, disabled, selecionar }: ListaContasDemoProps) {
  return (
    <ul aria-label="Contas de demonstração" className="grid gap-2.5 sm:grid-cols-2">
      {contasDemo.map(({ titulo, email, descricao, destaque }) => (
        <li key={email} className={destaque ? 'sm:col-span-2' : undefined}>
          <button
            type="button"
            disabled={disabled}
            aria-pressed={email === emailSelecionado}
            onClick={() => selecionar(email)}
            className="h-full w-full rounded-lg border border-outline bg-surface-subtle p-3 text-left transition-colors hover:border-primary hover:bg-white disabled:opacity-60 aria-pressed:border-primary aria-pressed:bg-white"
          >
            <span className="flex flex-wrap items-baseline justify-between gap-x-2">
              <strong className="text-sm text-primary">{titulo}</strong>
              <span className="inline-flex items-center gap-1 break-all font-mono text-[11px] text-accent">
                {email}
                <ArrowUpRight size={12} aria-hidden="true" className="shrink-0" />
              </span>
            </span>
            <span className="mt-1 block text-xs text-on-surface-muted">{descricao}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
