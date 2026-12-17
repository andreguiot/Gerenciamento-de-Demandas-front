import type { PerguntaChecklist } from './tiposDemanda';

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
  prazoAtendimento: string;
  criadaEm: string;
  atualizadaEm: string;
}

export interface SolicitacaoDetalhe extends SolicitacaoResumo {
  conversaAberta: boolean;
  dadosFormulario: Record<string, string>;
  respostasChecklist: (PerguntaChecklist & { resposta: boolean })[];
  pendencia: string | null;
  canceladaEm: string | null;
  anexos: AnexoSolicitacao[];
  complementos: ComplementoSolicitante[];
  mensagensJuridico: { id: string; texto: string; enviadoEm: string }[];
  atendimento: { atendenteId: string; respostaFinal: string; concluidoEm: string } | null;
}

export interface AnexoSolicitacao {
  id: string;
  nomeArquivo: string;
  tipoMidia: string;
  tamanhoBytes: number;
}

export interface ComplementoSolicitante {
  id: string;
  autorId: string;
  texto: string | null;
  enviadoEm: string;
  anexos: AnexoSolicitacao[];
}

export interface NovaSolicitacao {
  tipoDemandaId: string;
  dadosFormulario: Record<string, string>;
  respostasChecklist: Record<string, boolean>;
  dataLimite?: string;
  anexos: readonly File[];
}

export interface NotificacaoSolicitacao {
  id: string;
  solicitacaoId: string;
  status: StatusSolicitacao;
  mensagem: string | null;
  ocorridoEm: string;
}
