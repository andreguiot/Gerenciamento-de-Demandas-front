import { formatarDataHora } from '../../lib/datas';
import type { DependenciaJuridica } from '../../types/demandaJuridica';
import { SecaoPedido } from '../solicitacoes/SecaoPedido';
import { Badge } from '../ui/Badge';

export function DependenciasDemanda({ dependencias }: { dependencias: readonly DependenciaJuridica[] }) {
  return (
    <SecaoPedido titulo="Dependências de outras áreas">
      {dependencias.length === 0 ? <p className="text-sm text-on-surface-muted">Nenhuma dependência registrada.</p> : (
        <ul className="space-y-3">
          {dependencias.map(({ id, area, pendencia, resposta, registradaEm, resolvidaEm }) => (
            <li key={id} className="space-y-2 rounded-lg border border-outline p-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-primary">{area}</h3>
                <Badge tone={resolvidaEm ? 'success' : 'warning'}>{resolvidaEm ? 'Resolvida' : 'Em aberto'}</Badge>
              </div>
              <p className="whitespace-pre-wrap wrap-break-word">{pendencia}</p>
              <time dateTime={registradaEm} className="text-xs text-on-surface-muted">{formatarDataHora(registradaEm)}</time>
              {resposta && resolvidaEm && (
                <div className="space-y-1 border-t border-outline pt-2">
                  <p className="font-semibold">Resposta da área</p>
                  <p className="whitespace-pre-wrap wrap-break-word">{resposta}</p>
                  <time dateTime={resolvidaEm} className="text-xs text-on-surface-muted">{formatarDataHora(resolvidaEm)}</time>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </SecaoPedido>
  );
}
