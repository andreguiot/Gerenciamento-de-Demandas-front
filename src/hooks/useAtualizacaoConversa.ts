import { useEffect, useRef } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { SolicitacaoDetalhe } from '../types/solicitacoes';

export function useAtualizacaoConversa<T extends SolicitacaoDetalhe>(
  pedido: T, carregar: (id: string, signal: AbortSignal) => Promise<T>, setPedido: Dispatch<SetStateAction<T>>,
) {
  const pedidoAtual = useRef(pedido);
  useEffect(() => { pedidoAtual.current = pedido; }, [pedido]);
  const id = pedido.id;
  useEffect(() => {
    let controller: AbortController | undefined;
    let ativo = true;
    async function atualizar() {
      if (controller) return;
      const atual = new AbortController();
      const antes = pedidoAtual.current;
      controller = atual;
      try {
        const dados = await carregar(id, atual.signal);
        if (!ativo) return;
        setPedido((anterior) => {
          if (anterior !== antes) return anterior;
          const antigas = anterior.complementos.length + anterior.mensagensJuridico.length;
          const novas = dados.complementos.length + dados.mensagensJuridico.length;
          if (novas < antigas) return anterior;
          return dados;
        });
      } catch {
        // A próxima consulta tentará novamente sem interromper a conversa.
      } finally {
        controller = undefined;
      }
    }
    const intervalo = window.setInterval(() => void atualizar(), 5000);
    return () => { ativo = false; window.clearInterval(intervalo); controller?.abort(); };
  }, [id, carregar, setPedido]);
}
