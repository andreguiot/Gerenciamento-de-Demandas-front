import { encerrarSessao, obterSessao } from './sessao';

export async function acompanharEventosPainel(juridico: boolean, signal: AbortSignal, atualizar: () => void) {
  while (!signal.aborted) {
    try {
      const sessao = obterSessao();
      if (!sessao) return;
      const base = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const caminho = juridico ? '/juridico/solicitacoes/conversas/eventos' : '/solicitacoes/conversas/eventos';
      const resposta = await fetch(base + caminho, {
        headers: { Authorization: `Bearer ${sessao.accessToken}`, Accept: 'text/event-stream' }, signal,
      });
      if (resposta.status === 401) { encerrarSessao(); return; }
      if (resposta.status === 403) return;
      if (!resposta.ok || !resposta.body) throw new Error('Conexão indisponível');
      const leitor = resposta.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      while (!signal.aborted) {
        const parte = await leitor.read();
        if (parte.done) break;
        buffer += parte.value.replace(/\r\n/g, '\n');
        const eventos = buffer.split('\n\n');
        buffer = eventos.pop() ?? '';
        if (eventos.some((evento) => evento.split('\n').some((linha) => linha.trim() === 'data: atualizar'))) atualizar();
      }
    } catch {
      if (signal.aborted) return;
    }
    if (!signal.aborted) await new Promise<void>((resolve) => {
      const timer = window.setTimeout(resolve, 3000);
      signal.addEventListener('abort', () => { window.clearTimeout(timer); resolve(); }, { once: true });
    });
  }
}
