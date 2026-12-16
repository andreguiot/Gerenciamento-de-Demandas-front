import { useSyncExternalStore } from 'react';
import { obterSessao, observarSessao } from '../lib/sessao';

export function useSessao() {
  return useSyncExternalStore(observarSessao, obterSessao);
}
