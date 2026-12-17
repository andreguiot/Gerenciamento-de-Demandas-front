import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { Badge } from '../../components/ui/Badge';
import { Button, LinkButton } from '../../components/ui/Button';

import { PrazoFila } from '../../components/juridico/PrazoFila';
import { TempoNoStatus } from '../../components/solicitacoes/TempoNoStatus';
import { caminhoDemandaJuridica, juridicoConcluidas } from '../../data/papeis';
import { aguardaResposta } from '../../data/statusSolicitacao';
import { useConsulta } from '../../hooks/useConsulta';
import { ColunaKanban as ColunaKanbanCompartilhada } from '../../components/ColunaKanban';
import { listarFilaJuridico } from '../../services/filaJuridico';
import { iniciarAnaliseJuridica, solicitarComplemento } from '../../services/demandaJuridica';
import { Textarea } from '../../components/ui/Controls';
import type { ItemFilaJuridico } from '../../types/filaJuridico';

type Etapa = 'triagem' | 'analise' | 'espera';

function ColunaKanban({ titulo, itens, etapa, arrastar, soltar, mover }: {
  titulo: string; itens: ItemFilaJuridico[]; etapa: Etapa;
  arrastar: (item: ItemFilaJuridico) => void; soltar: (etapa: Etapa, alvo?: ItemFilaJuridico) => void;
  mover: (item: ItemFilaJuridico, etapa: Etapa) => void;
}) {
  return (
    <ColunaKanbanCompartilhada titulo={titulo} itens={itens}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => { event.preventDefault(); soltar(etapa); }}
      renderItem={(item) => {
          const caminho = caminhoDemandaJuridica(item.id);
          return (
            <li key={item.id} draggable onDragStart={(event) => { event.dataTransfer.effectAllowed = 'move'; arrastar(item); }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); event.stopPropagation(); soltar(etapa, item); }} className="group relative cursor-pointer space-y-2 rounded-lg border border-outline bg-white p-3 text-sm transition-colors focus-within:border-primary hover:border-primary hover:shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-accent">#{item.id}</span>
                <Badge tone={item.ajusteFila?.antecipado ? "warning" : "neutral"}>{item.ajusteFila?.antecipado ? "Antecipado · " : ""}posição {item.posicaoFila}</Badge>
              </div>
              <Link draggable={false} to={caminho} className="block font-semibold text-primary group-hover:underline after:absolute after:inset-0 after:rounded-lg focus:outline-none">{item.tipoDemandaNome}</Link>
              <p className="text-on-surface-muted">{item.escopoNome} · {item.solicitanteNome}</p>
              <PrazoFila item={item} />
              <TempoNoStatus atualizadaEm={item.atualizadaEm} />
              {aguardaResposta(item.status) && <p className="text-on-surface-muted">
                {item.status === 'AGUARDANDO_SOLICITANTE' ? 'Resposta do solicitante' : 'Resposta de outra área'}
              </p>}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-3">
                  {item.status === 'RECEBIDA' && <button type="button" className="relative z-10 text-xs font-semibold text-primary underline" onClick={() => mover(item, 'analise')}>Iniciar análise</button>}
                  {item.status === 'EM_ANALISE' && <button type="button" className="relative z-10 text-xs font-semibold text-primary underline" onClick={() => mover(item, 'espera')}>Solicitar resposta</button>}
                </div>
                <span aria-hidden="true" className="inline-flex items-center gap-1 text-xs font-semibold text-primary opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                  Visualizar pedido
                  <ArrowRight size={13} />
                </span>
              </div>
            </li>
          );
      }}
    />
  );
}

export function KanbanJuridicoPage() {
  const { resultado, recarregar } = useConsulta(listarFilaJuridico);
  const [arrastado, setArrastado] = useState<ItemFilaJuridico>();
  const [movimento, setMovimento] = useState<{ item: ItemFilaJuridico; etapa: Etapa }>();
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const itens = resultado.status === 'ready' ? resultado.data : [];
  const emTriagem = itens.filter(({ status }) => status === 'RECEBIDA');
  const emAnalise = itens.filter(({ status }) => status === 'EM_ANALISE');
  const aguardando = itens.filter(({ status }) => aguardaResposta(status));

  function soltar(etapa: Etapa, alvo?: ItemFilaJuridico) {
    if (!arrastado || arrastado.id === alvo?.id) return;
    setArrastado(undefined);
    setErro('');
    if (!(etapa === 'analise' && arrastado.status === 'RECEBIDA') && !(etapa === 'espera' && arrastado.status === 'EM_ANALISE')) {
      setErro('Esta mudança precisa ser feita pelo detalhe do pedido.');
      return;
    }
    setMovimento({ item: arrastado, etapa });
  }

  function mover(item: ItemFilaJuridico, etapa: Etapa) {
    setErro('');
    setMovimento({ item, etapa });
  }

  async function confirmar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!movimento || ocupado) return;
    const form = new FormData(event.currentTarget);
    setOcupado(true);
    setErro('');
    try {
      if (movimento.etapa === 'espera') {
        await solicitarComplemento(movimento.item.id, String(form.get('mensagem')).trim());
      } else {
        await iniciarAnaliseJuridica(movimento.item.id);
      }
      setMovimento(undefined);
      recarregar();
    } catch {
      setErro('Não foi possível concluir a movimentação. Atualize a fila e confira os dados antes de tentar novamente.');
      recarregar();
    } finally {
      setOcupado(false);
    }
  }

  return (
    <>
      <PageHeader title="Atividades" actions={<LinkButton variant="secondary" to={juridicoConcluidas}>Ver concluídas</LinkButton>} />
      {erro && !movimento && <p role="alert" className="mb-4 text-sm text-danger">{erro}</p>}
      {movimento && (
        <div role="dialog" aria-modal="true" aria-labelledby="titulo-movimento" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={(event) => void confirmar(event)} className="grid w-full max-w-md gap-4 rounded-xl bg-white p-6">
            <h2 id="titulo-movimento" className="font-heading text-lg">{movimento.etapa === 'espera' ? 'Solicitar resposta' : 'Iniciar análise do chamado'} #{movimento.item.id}</h2>
            {erro && <p role="alert" className="text-sm text-danger">{erro}</p>}
            {movimento.etapa === 'espera' ? (
              <label className="grid gap-2 text-sm">Mensagem ao solicitante<Textarea name="mensagem" required maxLength={2000} /></label>
            ) : <p>Confirme o início da análise deste chamado.</p>}
            <div className="flex justify-end gap-2"><Button variant="secondary" disabled={ocupado} onClick={() => setMovimento(undefined)}>Cancelar</Button><Button type="submit" disabled={ocupado}>{ocupado ? 'Aguarde…' : 'Confirmar'}</Button></div>
          </form>
        </div>
      )}
      {resultado.status === 'loading' && <p role="status">Carregando chamados…</p>}
      {resultado.status === 'error' && (
        <div className="space-y-3">
          <p role="alert">Não foi possível carregar o Kanban.</p>
          <Button variant="secondary" onClick={recarregar}>Tentar novamente</Button>
        </div>
      )}
      {resultado.status === 'ready' && (
        <div className="grid items-stretch gap-4 xl:grid-cols-3">
          <ColunaKanban titulo="Recebidos" itens={emTriagem} etapa="triagem" arrastar={setArrastado} soltar={soltar} mover={mover} />
          <ColunaKanban titulo="Em análise" itens={emAnalise} etapa="analise" arrastar={setArrastado} soltar={soltar} mover={mover} />
          <ColunaKanban titulo="Aguardando resposta" itens={aguardando} etapa="espera" arrastar={setArrastado} soltar={soltar} mover={mover} />
        </div>
      )}
    </>
  );
}
