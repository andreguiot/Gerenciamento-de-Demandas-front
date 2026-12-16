import { textoDeBusca } from '../lib/busca';
import type { FiltrosFilaJuridico, ItemFilaJuridico, NivelPrioridade, SituacaoPrazo } from '../types/filaJuridico';
import type { StatusSolicitacao } from '../types/solicitacoes';

export const prioridadeFila = {
  P1: { rotulo: 'P1 — Crítica', tom: 'danger' },
  P2: { rotulo: 'P2 — Alta', tom: 'warning' },
  P3: { rotulo: 'P3 — Média', tom: 'info' },
  P4: { rotulo: 'P4 — Baixa', tom: 'neutral' },
} as const satisfies Record<NivelPrioridade, { rotulo: string; tom: string }>;

export const opcoesPrioridade = Object.keys(prioridadeFila) as NivelPrioridade[];
export const statusFila = [
  'RECEBIDA', 'EM_ANALISE', 'AGUARDANDO_SOLICITANTE', 'AGUARDANDO_OUTRA_AREA',
] as const satisfies readonly StatusSolicitacao[];

export const prazoFila = {
  SEM_PRAZO: { rotulo: 'Sem prazo' },
  VENCIDA: { rotulo: 'Vencida', tom: 'danger' },
  VENCE_HOJE: { rotulo: 'Vence hoje', tom: 'warning' },
  VENCE_NESTA_SEMANA: { rotulo: 'Vence nesta semana', tom: 'warning' },
  NO_PRAZO: { rotulo: 'No prazo' },
} as const satisfies Record<SituacaoPrazo, { rotulo: string; tom?: string }>;

export function filtrarFila(itens: readonly ItemFilaJuridico[], filtros: FiltrosFilaJuridico) {
  const termo = textoDeBusca(filtros.busca.trim().replace(/^#\s*/, ''));

  // A posição é definida pelo Jurídico na fila geral, inclusive quando há filtros ativos.
  return itens.filter((item) => (
    (!filtros.prioridade || (item.prioridade ?? 'SEM_PRIORIDADE') === filtros.prioridade)
    && (!filtros.status || item.status === filtros.status)
    && (!filtros.escopoId || item.escopoId === filtros.escopoId)
    && (item.id.includes(termo) || textoDeBusca(item.tipoDemandaNome).includes(termo)
      || textoDeBusca(item.solicitanteNome).includes(termo))
  ));
}
