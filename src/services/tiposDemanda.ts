import { api } from '../lib/api';
import type { TipoDemanda } from '../types/tiposDemanda';

export async function listarTiposDemanda(signal: AbortSignal) {
  const { data } = await api.get<TipoDemanda[]>('/tipos-demanda', { signal });
  return data;
}
