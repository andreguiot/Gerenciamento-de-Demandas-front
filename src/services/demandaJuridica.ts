import { api } from '../lib/api';
import type { DadosPriorizacao, DemandaJuridica, PriorizacaoRegistrada } from '../types/demandaJuridica';
import type { SolicitacaoResumo } from '../types/solicitacoes';

export async function listarConversasJuridico(signal: AbortSignal) {
  const { data } = await api.get<(SolicitacaoResumo & { conversaAberta: boolean; solicitanteNome: string })[]>('/juridico/solicitacoes/conversas', { signal });
  return data;
}

function caminhoDemanda(id: string) {
  return `/juridico/solicitacoes/${encodeURIComponent(id)}`;
}

export async function consultarDemandaJuridica(id: string, signal: AbortSignal) {
  const { data } = await api.get<DemandaJuridica>(caminhoDemanda(id), { signal });
  return data;
}

export async function baixarAnexoJuridico(id: string, anexoId: string) {
  const { data } = await api.get<Blob>(`${caminhoDemanda(id)}/anexos/${encodeURIComponent(anexoId)}`, {
    responseType: 'blob', timeout: 60_000,
  });
  return data;
}

export async function registrarPriorizacao(id: string, valores: DadosPriorizacao) {
  const { data } = await api.post<PriorizacaoRegistrada>(`/juridico/fila/${encodeURIComponent(id)}/priorizacoes`, valores);
  return data;
}

export async function iniciarAnaliseJuridica(id: string) {
  const { data } = await api.patch<DemandaJuridica>(`${caminhoDemanda(id)}/analise`);
  return data;
}

export async function solicitarComplemento(id: string, pendencia: string) {
  const { data } = await api.patch<DemandaJuridica>(`${caminhoDemanda(id)}/pedido-complemento`, { pendencia });
  return data;
}

export async function encerrarConversa(id: string) {
  const { data } = await api.patch<DemandaJuridica>(`${caminhoDemanda(id)}/conversa/encerramento`);
  return data;
}

export async function enviarMensagemJuridica(id: string, pendencia: string) {
  const { data } = await api.post<DemandaJuridica>(`${caminhoDemanda(id)}/conversa/mensagens`, { pendencia });
  return data;
}

export async function registrarDependencia(id: string, area: string, pendencia: string) {
  const { data } = await api.post<DemandaJuridica>(`${caminhoDemanda(id)}/dependencias`, { area, pendencia });
  return data;
}

export async function resolverDependencia(id: string, dependenciaId: string, resposta: string) {
  const { data } = await api.patch<DemandaJuridica>(
    `${caminhoDemanda(id)}/dependencias/${encodeURIComponent(dependenciaId)}/resolucao`, { resposta },
  );
  return data;
}

export async function concluirDemandaJuridica(id: string, respostaFinal: string) {
  const { data } = await api.patch<DemandaJuridica>(`${caminhoDemanda(id)}/conclusao`, { respostaFinal });
  return data;
}
