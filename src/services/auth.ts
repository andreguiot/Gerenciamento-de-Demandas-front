import { api } from '../lib/api';
import type { Credenciais, RespostaLogin } from '../types/auth';

export async function autenticar(credenciais: Credenciais, signal?: AbortSignal) {
  const { data } = await api.post<RespostaLogin>('/auth/login', credenciais, {
    signal,
    headers: { Authorization: false },
  });
  return data;
}
