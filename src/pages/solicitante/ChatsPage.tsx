import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { Button } from '../../components/ui/Button';
import { caminhoDetalhePedido } from '../../data/papeis';
import { listarConversas } from '../../services/solicitacoes';

type Conversas = Awaited<ReturnType<typeof listarConversas>>;

export function ChatsPage() {
  const [conversas, setConversas] = useState<Conversas>();
  const [abertas, setAbertas] = useState(true);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    let controller: AbortController | undefined;
    function atualizar() {
      if (controller) return;
      const atual = new AbortController();
      controller = atual;
      void listarConversas(atual.signal).then((dados) => {
        if (!atual.signal.aborted) { setConversas(dados); setErro(false); }
      }, () => { if (!atual.signal.aborted) setErro(true); }).finally(() => { controller = undefined; });
    }
    atualizar();
    const intervalo = window.setInterval(atualizar, 5000);
    return () => { window.clearInterval(intervalo); controller?.abort(); };
  }, []);

  const visiveis = conversas?.filter((item) => item.conversaAberta === abertas);
  return (
    <>
      <PageHeader title="Chats" />
      <div className="mb-4 flex gap-2" role="group" aria-label="Filtrar conversas">
        <Button variant={abertas ? 'primary' : 'secondary'} aria-pressed={abertas} onClick={() => setAbertas(true)}>Ativos</Button>
        <Button variant={!abertas ? 'primary' : 'secondary'} aria-pressed={!abertas} onClick={() => setAbertas(false)}>Encerrados</Button>
      </div>
      {erro && <p role="alert" className="mb-3 text-danger">Não foi possível atualizar as conversas. Tentaremos novamente.</p>}
      {!conversas && !erro && <p role="status">Carregando conversas…</p>}
      {visiveis && (visiveis.length ? (
        <ul className="divide-y divide-outline overflow-hidden rounded-xl border border-outline bg-white">
          {visiveis.map((item) => (
            <li key={item.id}><Link to={caminhoDetalhePedido(item.id) + '#conversa'} className="block p-4 hover:bg-surface-subtle">
              <span className="font-mono text-sm text-accent">#{item.id}</span>
              <span className="ml-3 font-semibold text-primary">{item.tipoDemandaNome}</span>
            </Link></li>
          ))}
        </ul>
      ) : <p className="text-on-surface-muted">Nenhuma conversa {abertas ? 'ativa' : 'encerrada'}.</p>)}
    </>
  );
}
