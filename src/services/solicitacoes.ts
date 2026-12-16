import { api } from '../lib/api';
import type { NovaSolicitacao, SolicitacaoDetalhe, SolicitacaoResumo } from '../types/solicitacoes';

export async function listarMeusPedidos(signal: AbortSignal) {
  const { data } = await api.get<SolicitacaoResumo[]>('/solicitacoes', { signal });
  return data;
}

export async function consultarMeuPedido(id: string, signal: AbortSignal) {
  const { data } = await api.get<SolicitacaoDetalhe>(`/solicitacoes/${encodeURIComponent(id)}`, { signal });
  return data;
}

export async function abrirSolicitacao(pedido: NovaSolicitacao) {
  const corpo = new FormData();
  corpo.set('tipoDemandaId', pedido.tipoDemandaId);
  corpo.set('dadosFormulario', JSON.stringify(pedido.dadosFormulario));
  corpo.set('respostasChecklist', JSON.stringify(pedido.respostasChecklist));
  if (pedido.dataLimite) corpo.set('dataLimite', pedido.dataLimite);
  for (const anexo of pedido.anexos) corpo.append('anexos', anexo);

  const { data } = await api.post<SolicitacaoDetalhe>('/solicitacoes', corpo, { timeout: 60_000 });
  return data;
}
