import axios from 'axios';
import { encerrarSessao, obterSessao } from './sessao';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const sessao = obterSessao();
  if (sessao && !config.headers.has('Authorization')) {
    config.headers.set('Authorization', `Bearer ${sessao.accessToken}`);
  }

  return config;
});

api.interceptors.response.use(undefined, (erro: unknown) => {
  const sessao = obterSessao();
  if (
    sessao && axios.isAxiosError(erro) && erro.response?.status === 401
    && erro.config?.headers.get('Authorization') === `Bearer ${sessao.accessToken}`
  ) {
    encerrarSessao();
  }

  return Promise.reject(erro);
});
