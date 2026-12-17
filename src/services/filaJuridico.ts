import { api } from '../lib/api';
import type { ItemFilaJuridico } from '../types/filaJuridico';

export async function listarFilaJuridico(signal: AbortSignal) {
  const { data } = await api.get<ItemFilaJuridico[]>('/juridico/fila', { signal });
  return data;
}

export async function listarDemandasConcluidas(signal: AbortSignal) {
  const { data } = await api.get<ItemFilaJuridico[]>('/juridico/fila/concluidas', { signal });
  return data;
}

export async function ajustarFila(id: string, antecipado: boolean, motivo: string) {
  await api.post(`/juridico/fila/${encodeURIComponent(id)}/ajustes`, { antecipado, motivo });
}
