import { isAxiosError } from 'axios';
import { useRef, useState } from 'react';
import { consultarDemandaJuridica } from '../services/demandaJuridica';
import type { DemandaJuridica } from '../types/demandaJuridica';

export type ExecutarAcaoJuridica = (operacao: () => Promise<void>, mensagem: string) => Promise<void>;

export function useTratamentoJuridico(dados: DemandaJuridica, recarregar: () => void) {
  const [pedido, setPedido] = useState(dados);
  const [ocupado, setOcupado] = useState(false);
  const [retorno, setRetorno] = useState<{ erro: boolean; mensagem: string }>();
  const bloqueio = useRef(false);

  const executar: ExecutarAcaoJuridica = async (operacao, mensagem) => {
    if (bloqueio.current) return;
    bloqueio.current = true;
    setOcupado(true);
    setRetorno(undefined);
    try {
      await operacao();
      setRetorno({ erro: false, mensagem });
    } catch (erro) {
      const resposta = isAxiosError<{ message?: unknown }>(erro) ? erro.response : undefined;
      const status = resposta?.status;
      if (status === 403) {
        recarregar();
        return;
      }
      const incerto = status === undefined || status >= 500;
      const mensagemApi = resposta?.data?.message;
      setRetorno({
        erro: true,
        mensagem: incerto ? 'Não foi possível confirmar a operação. Confira o estado atual antes de reenviar.'
          : typeof mensagemApi === 'string' ? mensagemApi : 'Não foi possível registrar a operação. Confira os dados e tente novamente.',
      });
      if (incerto || status === 409 || status === 404) {
        try {
          setPedido(await consultarDemandaJuridica(pedido.id, AbortSignal.timeout(15_000)));
        } catch (falha) {
          if (isAxiosError(falha) && [403, 404].includes(falha.response?.status ?? 0)) recarregar();
        }
      }
    } finally {
      bloqueio.current = false;
      setOcupado(false);
    }
  };

  return { pedido, setPedido, ocupado, retorno, executar };
}
