import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { Badge } from '../../components/ui/Badge';
import { Button, LinkButton } from '../../components/ui/Button';

import { prazoFila, prioridadeFila } from '../../data/filaJuridico';
import { caminhoDemandaJuridica, juridicoConcluidas } from '../../data/papeis';
import { aguardaResposta } from '../../data/statusSolicitacao';
import { useConsulta } from '../../hooks/useConsulta';
import { usePaginacao } from '../../hooks/usePaginacao';
import { formatarData } from '../../lib/datas';
import { listarFilaJuridico } from '../../services/filaJuridico';
import { iniciarAnaliseJuridica, registrarPriorizacao, solicitarComplemento } from '../../services/demandaJuridica';
import { opcoesPrioridade } from '../../data/filaJuridico';
import { Input, Select, Textarea } from '../../components/ui/Controls';
import type { ItemFilaJuridico } from '../../types/filaJuridico';

type Etapa = 'triagem' | 'analise' | 'espera';

function ColunaKanban({ titulo, itens, etapa, arrastar, soltar, mover }: {
  titulo: string; itens: ItemFilaJuridico[]; etapa: Etapa;
  arrastar: (item: ItemFilaJuridico) => void; soltar: (etapa: Etapa, alvo?: ItemFilaJuridico) => void;
  mover: (item: ItemFilaJuridico, etapa: Etapa) => void;
}) {
  const tamanhoPagina = 4;
  const paginacao = usePaginacao(itens, tamanhoPagina);
  const inicio = itens.length === 0 ? 0 : (paginacao.pagina - 1) * tamanhoPagina + 1;
  const fim = Math.min(paginacao.pagina * tamanhoPagina, itens.length);
  return (
    <section aria-label={titulo} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); soltar(etapa); }} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-outline bg-surface-subtle">
      <header className="flex items-center justify-between gap-2 border-b border-[#70503d] bg-[#70503d] p-4">
        <h2 className="font-heading text-lg text-stone-100">{titulo}</h2>
        <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-stone-100">{itens.length}</span>
      </header>
      <ul className="flex-1 space-y-3 p-3">
        {paginacao.itens.map((item) => {
          const caminho = caminhoDemandaJuridica(item.id);
          const prioridade = item.prioridade && prioridadeFila[item.prioridade];
          const prazo = prazoFila[item.situacaoPrazo];
          return (
            <li key={item.id} draggable onDragStart={(event) => { event.dataTransfer.effectAllowed = 'move'; arrastar(item); }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); event.stopPropagation(); soltar(etapa, item); }} className="space-y-2 rounded-lg border border-outline bg-white p-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-accent">#{item.id}</span>
                {prioridade && <Badge tone={prioridade.tom}>{prioridade.rotulo} · posição {item.ordemNoNivel}</Badge>}
              </div>
              <Link to={caminho} className="block font-semibold text-primary hover:underline">{item.tipoDemandaNome}</Link>
              <p className="text-on-surface-muted">{item.escopoNome} · {item.solicitanteNome}</p>
              {item.dataLimite && (
                <p className="flex flex-wrap items-center gap-2">
                  <time dateTime={item.dataLimite}>{formatarData(item.dataLimite)}</time>
                  {'tom' in prazo && <Badge tone={prazo.tom}>{prazo.rotulo}</Badge>}
                </p>
              )}
              {aguardaResposta(item.status) ? (
                <p className="text-on-surface-muted">
                  {item.status === 'AGUARDANDO_SOLICITANTE' ? 'Resposta do solicitante' : 'Resposta de outra área'}
                </p>
              ) : !prioridade ? (
                <Link to={caminho + '#tratamento'} className="inline-block font-semibold text-primary hover:underline">Priorizar</Link>
              ) : item.status === 'RECEBIDA' && (
                <Link to={caminho} className="inline-block font-semibold text-primary hover:underline">Iniciar análise</Link>
              )}
              {!aguardaResposta(item.status) && (
                <div className="flex flex-wrap gap-3">
                  <button type="button" className="text-xs font-semibold text-primary underline" onClick={() => mover(item, 'analise')}>Priorizar ou ajustar posição</button>
                  {item.status === 'EM_ANALISE' && <button type="button" className="text-xs font-semibold text-primary underline" onClick={() => mover(item, 'espera')}>Solicitar resposta</button>}
                </div>
              )}
            </li>
          );
        })}
        {itens.length === 0 && <li className="p-3 text-sm text-on-surface-muted">Nenhuma demanda nesta etapa.</li>}
      </ul>
      <nav aria-label={`Paginação: ${titulo}`} className="flex items-center justify-between border-t border-outline px-3 py-2 text-xs text-on-surface-muted">
        <span aria-live="polite">{inicio}–{fim} de {itens.length}</span>
        <div className="flex items-center gap-1 font-semibold text-primary">
          <button type="button" aria-label="Página anterior" disabled={paginacao.pagina === 1}
            onClick={() => paginacao.setPagina(paginacao.pagina - 1)}
            className="grid size-9 place-items-center rounded hover:bg-white disabled:cursor-default disabled:opacity-30">
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <span aria-live="polite">{paginacao.pagina} / {paginacao.totalPaginas}</span>
          <button type="button" aria-label="Próxima página" disabled={paginacao.pagina === paginacao.totalPaginas}
            onClick={() => paginacao.setPagina(paginacao.pagina + 1)}
            className="grid size-9 place-items-center rounded hover:bg-white disabled:cursor-default disabled:opacity-30">
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </nav>
    </section>
  );
}

export function KanbanJuridicoPage() {
  const { resultado, recarregar } = useConsulta(listarFilaJuridico);
  const [arrastado, setArrastado] = useState<ItemFilaJuridico>();
  const [movimento, setMovimento] = useState<{ item: ItemFilaJuridico; etapa: Etapa; alvo?: ItemFilaJuridico }>();
  const [incluirMotivo, setIncluirMotivo] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const itens = resultado.status === 'ready' ? resultado.data : [];
  const emTriagem = itens.filter(({ status, prioridade }) => !aguardaResposta(status) && (status === 'RECEBIDA' || !prioridade));
  const emAnalise = itens.filter(({ status, prioridade }) => status === 'EM_ANALISE' && prioridade !== null);
  const aguardando = itens.filter(({ status }) => aguardaResposta(status));

  function soltar(etapa: Etapa, alvo?: ItemFilaJuridico) {
    if (!arrastado || arrastado.id === alvo?.id) return;
    setArrastado(undefined);
    setErro('');
    setIncluirMotivo(false);
    if (etapa === 'triagem' || aguardaResposta(arrastado.status) || (etapa === 'espera' && arrastado.status !== 'EM_ANALISE')) {
      setErro('Esta mudança precisa ser feita pelo detalhe do pedido.');
      return;
    }
    setMovimento({ item: arrastado, etapa, alvo });
  }

  function mover(item: ItemFilaJuridico, etapa: Etapa) {
    setErro('');
    setIncluirMotivo(false);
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
        const prioridade = opcoesPrioridade.find((nivel) => nivel === form.get('prioridade'));
        if (!prioridade) throw new Error('Escolha uma prioridade.');
        const alvo = movimento.alvo;
        const nivel = itens.filter((item) => item.prioridade === prioridade && item.id !== movimento.item.id);
        let ordem = nivel.length + 1;
        if (alvo && alvo.prioridade === prioridade && alvo.ordemNoNivel !== null) {
          ordem = alvo.ordemNoNivel;
          if (movimento.item.prioridade === prioridade && movimento.item.ordemNoNivel !== null && movimento.item.ordemNoNivel < ordem) ordem--;
        }
        await registrarPriorizacao(movimento.item.id, { prioridade, ordemNoNivel: ordem, esforcoEstimadoHoras: Number(form.get('esforco')), justificativa: incluirMotivo ? String(form.get('motivo')).trim() : undefined });
        if (movimento.item.status === 'RECEBIDA') await iniciarAnaliseJuridica(movimento.item.id);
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
      <PageHeader title="Kanban do Jurídico" actions={<LinkButton variant="secondary" to={juridicoConcluidas}>Ver concluídas</LinkButton>} />
      {erro && !movimento && <p role="alert" className="mb-4 text-sm text-danger">{erro}</p>}
      {movimento && (
        <div role="dialog" aria-modal="true" aria-labelledby="titulo-movimento" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={(event) => void confirmar(event)} className="grid w-full max-w-md gap-4 rounded-xl bg-white p-6">
            <h2 id="titulo-movimento" className="font-heading text-lg">{movimento.etapa === 'espera' ? 'Solicitar resposta' : 'Priorizar demanda'} #{movimento.item.id}</h2>
            {erro && <p role="alert" className="text-sm text-danger">{erro}</p>}
            {movimento.etapa === 'espera' ? (
              <label className="grid gap-2 text-sm">Mensagem ao solicitante<Textarea name="mensagem" required maxLength={2000} /></label>
            ) : (
              <>
                <label className="grid gap-2 text-sm">Prioridade<Select name="prioridade" required defaultValue={movimento.alvo?.prioridade ?? movimento.item.prioridade ?? ''}><option value="" disabled>Selecione</option>{opcoesPrioridade.map((nivel) => <option key={nivel} value={nivel}>{prioridadeFila[nivel].rotulo}</option>)}</Select></label>
                {movimento.alvo && <p className="text-sm">A posição será antes do pedido #{movimento.alvo.id} se o nível for o mesmo.</p>}
                <label className="grid gap-2 text-sm">Esforço estimado em horas<Input name="esforco" type="number" required min={0.01} max={99999999.99} step={0.01} defaultValue={movimento.item.esforcoEstimadoHoras ?? ''} /></label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={incluirMotivo} onChange={(event) => setIncluirMotivo(event.target.checked)} />Adicionar justificativa</label>
                {incluirMotivo && <label className="grid gap-2 text-sm">Justificativa<Textarea name="motivo" required maxLength={2000} /></label>}
              </>
            )}
            <div className="flex justify-end gap-2"><Button variant="secondary" disabled={ocupado} onClick={() => setMovimento(undefined)}>Cancelar</Button><Button type="submit" disabled={ocupado}>{ocupado ? 'Aguarde…' : 'Confirmar'}</Button></div>
          </form>
        </div>
      )}
      {resultado.status === 'loading' && <p role="status">Carregando demandas…</p>}
      {resultado.status === 'error' && (
        <div className="space-y-3">
          <p role="alert">Não foi possível carregar o Kanban.</p>
          <Button variant="secondary" onClick={recarregar}>Tentar novamente</Button>
        </div>
      )}
      {resultado.status === 'ready' && (
        <div className="grid items-stretch gap-4 xl:grid-cols-3">
          <ColunaKanban titulo="Aguardando priorização" itens={emTriagem} etapa="triagem" arrastar={setArrastado} soltar={soltar} mover={mover} />
          <ColunaKanban titulo="Em análise" itens={emAnalise} etapa="analise" arrastar={setArrastado} soltar={soltar} mover={mover} />
          <ColunaKanban titulo="Aguardando resposta" itens={aguardando} etapa="espera" arrastar={setArrastado} soltar={soltar} mover={mover} />
        </div>
      )}
    </>
  );
}
