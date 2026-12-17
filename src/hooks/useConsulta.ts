import { useEffect, useState } from 'react';

type Resultado<T> =
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'error'; error: unknown };

export function useConsulta<T>(carregar: (signal: AbortSignal) => Promise<T>, chave?: string) {
  const [versao, setVersao] = useState(0);
  const [consulta, setConsulta] = useState<{
    carregar: typeof carregar;
    versao: number;
    chave?: string;
    resultado: Resultado<T>;
  }>();

  useEffect(() => {
    const controller = new AbortController();

    carregar(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) {
          setConsulta({ carregar, versao, chave, resultado: { status: 'ready', data } });
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setConsulta({ carregar, versao, chave, resultado: { status: 'error', error } });
        }
      },
    );

    return () => controller.abort();
  }, [carregar, versao, chave]);

  const resultado: Resultado<T> = consulta?.versao === versao && consulta.carregar === carregar && consulta.chave === chave
    ? consulta.resultado
    : { status: 'loading' };

  return { resultado, recarregar: () => setVersao((anterior) => anterior + 1) };
}
