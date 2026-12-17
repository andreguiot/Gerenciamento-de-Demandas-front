import { CheckCircle2, FileText } from 'lucide-react';
import type { TipoDemanda } from '../../types/tiposDemanda';

interface CatalogoDemandasProps {
  tipos: readonly TipoDemanda[];
  selecionadoId?: string;
  bloqueado: boolean;
  onSelecionar: (id: string) => void;
}

export function CatalogoDemandas({ tipos, selecionadoId, bloqueado, onSelecionar }: CatalogoDemandasProps) {
  return (
    <section aria-labelledby="titulo-catalogo" className="space-y-4">
      <div className="space-y-1">
        <h2 id="titulo-catalogo" className="font-heading text-xl text-primary">Escolha o tipo de chamado</h2>
        <p className="text-sm text-on-surface-muted">O catálogo mostra os tipos disponíveis para o seu escopo.</p>
      </div>
      <fieldset disabled={bloqueado}>
        <legend className="sr-only">Tipo de chamado</legend>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {tipos.map(({ id, nome, formulario, prazoDiasUteis }) => (
            <label
              key={id}
              className="flex min-h-24 cursor-pointer items-start gap-3 rounded-xl border border-outline bg-white p-4 transition-colors hover:border-primary has-checked:border-primary has-checked:bg-surface-subtle has-disabled:cursor-default has-disabled:opacity-65 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input
                type="radio"
                name="tipoDemandaId"
                value={id}
                disabled={!formulario}
                checked={id === selecionadoId}
                onChange={() => onSelecionar(id)}
                className="sr-only"
              />
              <FileText size={22} aria-hidden="true" className="shrink-0 text-primary" />
              <span className="min-w-0 grow">
                <span className="block font-bold text-primary">{nome}</span>
                {prazoDiasUteis != null && <span className="mt-1 block text-sm text-on-surface-muted">Prazo de atendimento: até {prazoDiasUteis} {prazoDiasUteis === 1 ? 'dia útil' : 'dias úteis'}</span>}
                {!formulario && <span className="block text-sm text-on-surface-muted">Formulário indisponível</span>}
              </span>
              {id === selecionadoId && <CheckCircle2 size={18} aria-hidden="true" className="shrink-0 text-primary" />}
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
