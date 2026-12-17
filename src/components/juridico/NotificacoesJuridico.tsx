import { Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { caminhoDemandaJuridica } from '../../data/papeis';
import { api } from '../../lib/api';
import { acompanharEventosPainel } from '../../lib/eventosPainel';

interface Mensagem { id: string; solicitacaoId: string; mensagem: string | null }

export function NotificacoesJuridico() {
  const { key } = useLocation();
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [erro, setErro] = useState(false);
  useEffect(() => {
    let controller: AbortController | undefined;
    function atualizar() {
      controller?.abort();
      const atual = new AbortController();
      controller = atual;
      void api.get<Mensagem[]>('/juridico/solicitacoes/notificacoes/mensagens', { signal: atual.signal }).then(({ data }) => {
        if (!atual.signal.aborted) { setMensagens(data); setErro(false); }
      }, () => { if (!atual.signal.aborted) setErro(true); }).finally(() => { if (controller === atual) controller = undefined; });
    }
    const fluxo = new AbortController();
    void acompanharEventosPainel(true, fluxo.signal, atualizar);
    return () => { fluxo.abort(); controller?.abort(); };
  }, [key]);

  async function ler(id: string) {
    try {
      await api.patch(`/juridico/solicitacoes/notificacoes/mensagens/${encodeURIComponent(id)}`);
      setMensagens((anteriores) => anteriores.filter((item) => item.id !== id));
    } catch { setErro(true); }
  }

  return (
    <section aria-label="Notificações de mensagens" className="mt-4 border-t border-primary-container pt-4 text-sm">
      <details open={mensagens.length > 0 || undefined}>
        <summary className="cursor-pointer rounded px-2 py-1.5"><Bell size={16} aria-hidden="true" className="mr-2 inline-block" />Notificações <span aria-live="polite">({mensagens.length})</span></summary>
        {erro && <p role="status" className="px-2 py-1">Não foi possível atualizar as notificações.</p>}
        <ul className="mt-2 max-h-80 space-y-2 overflow-y-auto">
          {mensagens.map((item) => <li key={item.id}>
            <Link to={caminhoDemandaJuridica(item.solicitacaoId) + '#conversa'} onClick={() => void ler(item.id)} className="block rounded-md bg-primary-container p-2">
              <span className="block font-semibold">Mensagem no pedido #{item.solicitacaoId}</span>
              <span className="mt-1 block line-clamp-3 wrap-break-word">{item.mensagem || 'Anexo enviado pelo solicitante.'}</span>
            </Link>
          </li>)}
        </ul>
      </details>
    </section>
  );
}
