export type StatusSolicitacao =
  | 'RECEBIDA'
  | 'EM_ANALISE'
  | 'AGUARDANDO_SOLICITANTE'
  | 'AGUARDANDO_OUTRA_AREA'
  | 'CONCLUIDA'
  | 'CANCELADA_PELO_SOLICITANTE';

export interface SolicitacaoResumo {
  id: string;
  tipoDemandaId: string;
  tipoDemandaNome: string;
  status: StatusSolicitacao;
  dataLimite: string | null;
  criadaEm: string;
}

export interface SolicitacaoDetalhe extends SolicitacaoResumo {
  pendencia: string | null;
  atendimento: { respostaFinal: string } | null;
}

export interface NovaSolicitacao {
  tipoDemandaId: string;
  dadosFormulario: Record<string, string>;
  respostasChecklist: Record<string, boolean>;
  dataLimite?: string;
  anexos: readonly File[];
}
