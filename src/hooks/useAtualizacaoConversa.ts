import { useEffect, useRef } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { SolicitacaoDetalhe } from '../types/solicitacoes';
import { encerrarSessao, obterSessao } from '../lib/sessao';

export function useAtualizacaoConversa<T extends SolicitacaoDetalhe>(
  pedido: T, carregar: (id: string, signal: AbortSignal) => Promise<T>, setPedido: Dispatch<SetStateAction<T>>, juridico = false,
) {
  const pedidoAtual = useRef(pedido);
  useEffect(() => { pedidoAtual.current = pedido; }, [pedido]);
  const id = pedido.id;
  useEffect(() => {
    const controller = new AbortController();
    let ativo = true;
    let consultando = false;
    let pendente = false;
    async function atualizar() {
      if (consultando) { pendente = true; return; }
      consultando = true;
      const antes = pedidoAtual.current;
      try {
        const dados = await carregar(id, controller.signal);
        if (!ativo) return;
        setPedido((anterior) => {
          if (anterior !== antes) return anterior;
          const antigas = anterior.complementos.length + anterior.mensagensJuridico.length;
          const novas = dados.complementos.length + dados.mensagensJuridico.length;
          if (novas < antigas) return anterior;
          return dados;
        });
      } catch {
        // A reconexão consulta novamente sem interromper a conversa.
      } finally {
        consultando = false;
        if (pendente && ativo) { pendente = false; void atualizar(); }
      }
    }
    async function conectar() {
      while (ativo) {
        try {
          const sessao = obterSessao();
          if (!sessao) return;
          const base = import.meta.env.VITE_API_URL || 'http://localhost:3000';
          const prefixo = juridico ? '/juridico/solicitacoes/' : '/solicitacoes/';
          const resposta = await fetch(`${base}${prefixo}${encodeURIComponent(id)}/conversa/eventos`, {
            headers: { Authorization: `Bearer ${sessao.accessToken}`, Accept: 'text/event-stream' }, signal: controller.signal,
          });
          if (resposta.status === 401) { encerrarSessao(); return; }
          if (resposta.status === 403) return;
          if (!resposta.ok || !resposta.body) throw new Error('Conexão indisponível');
          const leitor = resposta.body.pipeThrough(new TextDecoderStream()).getReader();
          let buffer = '';
          while (ativo) {
            const parte = await leitor.read();
            if (parte.done) break;
            buffer += parte.value.replace(/\r\n/g, '\n');
            const eventos = buffer.split('\n\n');
            buffer = eventos.pop() ?? '';
            if (eventos.some((evento) => evento.split('\n').some((linha) => linha.trim() === 'data: atualizar'))) void atualizar();
          }
        } catch {
          if (!ativo) return;
        }
        if (ativo) await new Promise<void>((resolve) => {
          const timer = window.setTimeout(resolve, 3000);
          controller.signal.addEventListener('abort', () => { window.clearTimeout(timer); resolve(); }, { once: true });
        });
      }
    }
    void conectar();
    return () => { ativo = false; controller.abort(); };
  }, [id, carregar, setPedido, juridico]);
}
