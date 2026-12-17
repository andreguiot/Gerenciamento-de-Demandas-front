import { Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { caminhoDetalhePedido } from '../../data/papeis';
import { apresentarStatus } from '../../data/statusSolicitacao';
import { listarNotificacoes, lerNotificacao } from '../../services/solicitacoes';
import type { NotificacaoSolicitacao } from '../../types/solicitacoes';
import { acompanharEventosPainel } from '../../lib/eventosPainel';

export function NotificacoesSolicitante() {
  const { key } = useLocation();
  const [notificacoes, setNotificacoes] = useState<NotificacaoSolicitacao[]>([]);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    let consulta: AbortController | undefined;

    function carregar() {
      consulta?.abort();
      const atual = new AbortController();
      consulta = atual;
      void listarNotificacoes(atual.signal).then((data) => {
        if (atual.signal.aborted) return;
        setNotificacoes(data);
        setErro(false);
      }, () => {
        if (!atual.signal.aborted) setErro(true);
      });
    }

    const fluxo = new AbortController();
    void acompanharEventosPainel(false, fluxo.signal, carregar);
    return () => {
      consulta?.abort();
      fluxo.abort();
    };
  }, [key]);

  async function abrir(id: string) {
    try {
      await lerNotificacao(id);
      setNotificacoes((itens) => itens.filter((item) => item.id !== id));
    } catch {
      setErro(true);
    }
  }

  return (
    <section aria-label="Notificações dos pedidos" className="mt-4 border-t border-primary-container pt-4 text-sm">
      <details open={notificacoes.length > 0 || undefined}>
        <summary className="cursor-pointer rounded px-2 py-1.5 focus-visible:outline-white">
          <Bell size={16} aria-hidden="true" className="mr-2 inline-block" />
          Notificações <span aria-live="polite">({notificacoes.length})</span>
        </summary>
        {erro && <p role="status" className="px-2 py-1">Não foi possível atualizar as notificações.</p>}
        {!erro && notificacoes.length === 0 && <p className="px-2 py-1 text-on-primary-container">Sem novas notificações.</p>}
        <ul className="mt-2 max-h-80 space-y-2 overflow-y-auto">
          {notificacoes.map(({ id, solicitacaoId, mensagem, status }) => (
            <li key={id}>
              <Link
                to={caminhoDetalhePedido(solicitacaoId) + (mensagem ? '#conversa' : '')}
                onClick={() => void abrir(id)}
                className="block rounded-md bg-primary-container p-2 focus-visible:outline-white"
              >
                <span className="block font-semibold">Pedido #{solicitacaoId} · {apresentarStatus(status, true).rotulo}</span>
                {mensagem && <span className="mt-1 block line-clamp-3 wrap-break-word">{mensagem}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
