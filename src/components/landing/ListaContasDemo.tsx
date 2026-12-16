import { ArrowUpRight } from 'lucide-react';
import { contasDemo } from '../../data/contasDemo';

interface ListaContasDemoProps {
  emailSelecionado: string | null;
  disabled: boolean;
  selecionar: (email: string) => void;
}

export function ListaContasDemo({ emailSelecionado, disabled, selecionar }: ListaContasDemoProps) {
  return (
    <ul aria-label="Contas de demonstração" className="grid gap-3">
      {contasDemo.map(({ titulo, email, descricao }) => (
        <li key={email}>
          <button
            type="button"
            disabled={disabled}
            aria-pressed={email === emailSelecionado}
            onClick={() => selecionar(email)}
            className="w-full rounded-lg border border-outline bg-surface-subtle p-4 text-left transition-colors hover:border-primary hover:bg-white disabled:opacity-60 aria-pressed:border-primary aria-pressed:bg-white"
          >
            <span className="flex flex-wrap items-baseline justify-between gap-x-3">
              <strong className="text-primary">{titulo}</strong>
              <span className="inline-flex items-center gap-1 font-mono text-xs text-accent">
                {email}
                <ArrowUpRight size={13} aria-hidden="true" />
              </span>
            </span>
            <span className="mt-1 block text-sm text-on-surface-muted">{descricao}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
