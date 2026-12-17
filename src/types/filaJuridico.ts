import type { SolicitacaoResumo, StatusSolicitacao } from './solicitacoes';

export type NivelPrioridade = 'P1' | 'P2' | 'P3' | 'P4';
export type SituacaoPrazo = 'SEM_PRAZO' | 'VENCIDA' | 'VENCE_HOJE' | 'VENCE_NESTA_SEMANA' | 'NO_PRAZO';

export interface ItemFilaJuridico extends SolicitacaoResumo {
  posicaoFila: number;
  ajusteFila: { antecipado: boolean; motivo: string; autor: string; registradoEm: string } | null;
  solicitanteNome: string;
  escopoId: string;
  escopoNome: string;
  situacaoPrazo: SituacaoPrazo;
  prioridade: NivelPrioridade | null;
  ordemNoNivel: number | null;
  esforcoEstimadoHoras: number | null;
  justificativa: string | null;
  atendenteId: string | null;
  priorizadaEm: string | null;
}

export interface FiltrosFilaJuridico {
  busca: string;
  antecipados: boolean;
  status: StatusSolicitacao | '';
  escopoId: string;
}
