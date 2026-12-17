import { ArrowUpRight } from 'lucide-react';
import { contaAtendimentoDemo, contasSolicitantesDemo } from '../../data/contasDemo';

interface ListaContasDemoProps {
  emailSelecionado: string | null;
  disabled: boolean;
  selecionar: (email: string) => void;
}

export function ListaContasDemo({ emailSelecionado, disabled, selecionar }: ListaContasDemoProps) {
  const grupos = [
    { id: 'solicitantes', rotulo: 'Solicitantes', contas: contasSolicitantesDemo, colunas: 'sm:grid-cols-2' },
    { id: 'atendimento', rotulo: 'Atendimento', contas: [contaAtendimentoDemo], colunas: '' },
  ];

  return (
    <div className="space-y-3">
      {grupos.map(({ id, rotulo, contas, colunas }) => (
        <div key={id}>
          <p id={`contas-demo-${id}`} className="mb-1.5 text-xs font-semibold text-on-surface-muted">{rotulo}</p>
          <ul aria-labelledby={`contas-demo-${id}`} className={`grid gap-2.5 ${colunas}`}>
            {contas.map(({ titulo, email, descricao }) => (
              <li key={email}>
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
        </div>
      ))}
    </div>
  );
}
