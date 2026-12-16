import { useEffect, useState } from 'react';

type Resultado<T> =
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'error'; error: unknown };

export function useConsulta<T>(carregar: (signal: AbortSignal) => Promise<T>) {
  const [versao, setVersao] = useState(0);
  const [consulta, setConsulta] = useState<{
    carregar: typeof carregar;
    versao: number;
    resultado: Resultado<T>;
  }>();

  useEffect(() => {
    const controller = new AbortController();

    carregar(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) {
          setConsulta({ carregar, versao, resultado: { status: 'ready', data } });
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setConsulta({ carregar, versao, resultado: { status: 'error', error } });
        }
      },
    );

    return () => controller.abort();
  }, [carregar, versao]);

  const resultado: Resultado<T> = consulta?.versao === versao && consulta.carregar === carregar
    ? consulta.resultado
    : { status: 'loading' };

  return { resultado, recarregar: () => setVersao((anterior) => anterior + 1) };
}
