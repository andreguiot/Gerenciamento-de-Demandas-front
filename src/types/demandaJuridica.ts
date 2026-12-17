import type { NivelPrioridade } from './filaJuridico';
import type { SolicitacaoDetalhe } from './solicitacoes';

export interface DemandaJuridica extends SolicitacaoDetalhe {
  solicitanteNome: string;
  escopoId: string;
  escopoNome: string;
  dependencias: DependenciaJuridica[];
}

export interface DependenciaJuridica {
  id: string;
  area: string;
  pendencia: string;
  resposta: string | null;
  registradaEm: string;
  resolvidaEm: string | null;
}

export interface DadosPriorizacao {
  prioridade: NivelPrioridade;
  ordemNoNivel: number;
  esforcoEstimadoHoras: number;
  justificativa?: string;
}

export interface PriorizacaoRegistrada extends DadosPriorizacao {
  solicitacaoId: string;
  atendenteId: string;
  registradaEm: string;
}
