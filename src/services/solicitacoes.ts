import { api } from '../lib/api';
import type { SolicitacaoDetalhe, SolicitacaoResumo } from '../types/solicitacoes';

export async function listarMeusPedidos(signal: AbortSignal) {
  const { data } = await api.get<SolicitacaoResumo[]>('/solicitacoes', { signal });
  return data;
}

export async function consultarMeuPedido(id: string, signal: AbortSignal) {
  const { data } = await api.get<SolicitacaoDetalhe>(`/solicitacoes/${encodeURIComponent(id)}`, { signal });
  return data;
}
