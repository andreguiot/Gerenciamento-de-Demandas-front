import type { StatusSolicitacao } from '../types/solicitacoes';

export const statusSolicitacao = {
  RECEBIDA: { rotulo: 'Recebida', tom: 'neutral' },
  EM_ANALISE: { rotulo: 'Em análise', tom: 'info' },
  AGUARDANDO_SOLICITANTE: { rotulo: 'Aguardando solicitante', tom: 'warning' },
  AGUARDANDO_OUTRA_AREA: { rotulo: 'Aguardando outra área', tom: 'neutral' },
  CONCLUIDA: { rotulo: 'Concluída', tom: 'success' },
  CANCELADA_PELO_SOLICITANTE: { rotulo: 'Cancelada pelo solicitante', tom: 'danger' },
} as const satisfies Record<StatusSolicitacao, { rotulo: string; tom: string }>;

export const opcoesStatus = Object.keys(statusSolicitacao) as StatusSolicitacao[];
