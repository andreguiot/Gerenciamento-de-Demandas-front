import type { StatusSolicitacao } from '../types/solicitacoes';

export const statusSolicitacao = {
  RECEBIDA: { rotulo: 'Recebida', tom: 'neutral' },
  EM_ANALISE: { rotulo: 'Em análise', tom: 'info' },
  AGUARDANDO_SOLICITANTE: { rotulo: 'Aguardando resposta', tom: 'warning' },
  AGUARDANDO_OUTRA_AREA: { rotulo: 'Aguardando resposta', tom: 'neutral' },
  CONCLUIDA: { rotulo: 'Concluída', tom: 'success' },
  CANCELADA_PELO_SOLICITANTE: { rotulo: 'Cancelada pelo solicitante', tom: 'danger' },
} as const satisfies Record<StatusSolicitacao, { rotulo: string; tom: string }>;

export const opcoesStatus = (Object.keys(statusSolicitacao) as StatusSolicitacao[])
  .filter((status) => status !== 'AGUARDANDO_OUTRA_AREA');

export function apresentarStatus(status: StatusSolicitacao, solicitante = false) {
  return solicitante && status === 'RECEBIDA'
    ? { ...statusSolicitacao.RECEBIDA, rotulo: 'Enviada' }
    : statusSolicitacao[status];
}

export function aguardaResposta(status: StatusSolicitacao) {
  return status === 'AGUARDANDO_SOLICITANTE' || status === 'AGUARDANDO_OUTRA_AREA';
}
