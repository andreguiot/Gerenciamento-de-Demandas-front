import type { NotificacaoSolicitacao } from '../types/solicitacoes';
import { api } from '../lib/api';
import type { NovaSolicitacao, SolicitacaoDetalhe, SolicitacaoResumo } from '../types/solicitacoes';

function caminhoSolicitacao(id: string) {
  return `/solicitacoes/${encodeURIComponent(id)}`;
}

export async function listarMeusPedidos(signal: AbortSignal) {
  const { data } = await api.get<SolicitacaoResumo[]>('/solicitacoes', { signal });
  return data;
}

export async function listarConversas(signal: AbortSignal) {
  const { data } = await api.get<(SolicitacaoResumo & { conversaAberta: boolean })[]>('/solicitacoes/conversas', { signal });
  return data;
}

export async function consultarMeuPedido(id: string, signal: AbortSignal) {
  const { data } = await api.get<SolicitacaoDetalhe>(caminhoSolicitacao(id), { signal });
  return data;
}

export async function baixarAnexoPedido(id: string, anexoId: string) {
  const { data } = await api.get<Blob>(`${caminhoSolicitacao(id)}/anexos/${encodeURIComponent(anexoId)}`, {
    responseType: 'blob',
    timeout: 60_000,
  });
  return data;
}

export async function enviarComplementoPedido(id: string, texto: string, anexos: readonly File[]) {
  const corpo = new FormData();
  if (texto.trim()) corpo.set('texto', texto.trim());
  for (const anexo of anexos) corpo.append('anexos', anexo);

  const { data } = await api.post<SolicitacaoDetalhe>(`${caminhoSolicitacao(id)}/complementos`, corpo, { timeout: 60_000 });
  return data;
}

export async function cancelarPedido(id: string) {
  const { data } = await api.patch<SolicitacaoDetalhe>(`${caminhoSolicitacao(id)}/cancelamento`);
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

export async function listarNotificacoes(signal: AbortSignal) {
  const { data } = await api.get<NotificacaoSolicitacao[]>('/solicitacoes/notificacoes', { signal });
  return data;
}

export async function lerNotificacao(id: string) {
  await api.patch(`/solicitacoes/notificacoes/${encodeURIComponent(id)}`);
}
