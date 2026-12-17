import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { Badge } from '../../components/ui/Badge';
import { Button, LinkButton } from '../../components/ui/Button';
import { Paginacao } from '../../components/ui/Paginacao';
import { prazoFila, prioridadeFila } from '../../data/filaJuridico';
import { caminhoDemandaJuridica, juridicoConcluidas } from '../../data/papeis';
import { aguardaResposta } from '../../data/statusSolicitacao';
import { useConsulta } from '../../hooks/useConsulta';
import { usePaginacao } from '../../hooks/usePaginacao';
import { formatarData } from '../../lib/datas';
import { listarFilaJuridico } from '../../services/filaJuridico';
import type { ItemFilaJuridico } from '../../types/filaJuridico';

function ColunaKanban({ titulo, itens }: { titulo: string; itens: ItemFilaJuridico[] }) {
  const paginacao = usePaginacao(itens, 4);
  return (
    <section aria-label={titulo} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-outline bg-surface-subtle">
      <header className="flex items-center justify-between gap-2 border-b border-outline bg-white p-4">
        <h2 className="font-heading text-lg text-primary">{titulo}</h2>
        <Badge>{itens.length}</Badge>
      </header>
      <ul className="flex-1 space-y-3 p-3">
        {paginacao.itens.map((item) => {
          const caminho = caminhoDemandaJuridica(item.id);
          const prioridade = item.prioridade && prioridadeFila[item.prioridade];
          const prazo = prazoFila[item.situacaoPrazo];
          return (
            <li key={item.id} className="space-y-2 rounded-lg border border-outline bg-white p-3 text-sm">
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
            </li>
          );
        })}
        {itens.length === 0 && <li className="p-3 text-sm text-on-surface-muted">Nenhuma demanda nesta etapa.</li>}
      </ul>
      {paginacao.totalPaginas > 1 && (
        <div className="border-t border-outline bg-white p-3">
          <Paginacao label={`Paginação: ${titulo}`} {...paginacao} />
        </div>
      )}
    </section>
  );
}

export function KanbanJuridicoPage() {
  const { resultado, recarregar } = useConsulta(listarFilaJuridico);
  const itens = resultado.status === 'ready' ? resultado.data : [];
  const emTriagem = itens.filter(({ status, prioridade }) => !aguardaResposta(status) && (status === 'RECEBIDA' || !prioridade));
  const emAnalise = itens.filter(({ status, prioridade }) => status === 'EM_ANALISE' && prioridade !== null);
  const aguardando = itens.filter(({ status }) => aguardaResposta(status));

  return (
    <>
      <PageHeader title="Kanban do Jurídico" actions={<LinkButton variant="secondary" to={juridicoConcluidas}>Ver concluídas</LinkButton>} />
      {resultado.status === 'loading' && <p role="status">Carregando demandas…</p>}
      {resultado.status === 'error' && (
        <div className="space-y-3">
          <p role="alert">Não foi possível carregar o Kanban.</p>
          <Button variant="secondary" onClick={recarregar}>Tentar novamente</Button>
        </div>
      )}
      {resultado.status === 'ready' && (
        <div className="grid items-stretch gap-4 xl:grid-cols-3">
          <ColunaKanban titulo="Aguardando priorização" itens={emTriagem} />
          <ColunaKanban titulo="Em análise" itens={emAnalise} />
          <ColunaKanban titulo="Aguardando resposta" itens={aguardando} />
        </div>
      )}
    </>
  );
}
