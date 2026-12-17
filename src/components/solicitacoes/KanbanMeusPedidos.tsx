import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { caminhoDetalhePedido } from '../../data/papeis';
import { aguardaResposta } from '../../data/statusSolicitacao';
import { formatarData } from '../../lib/datas';
import type { SolicitacaoResumo, StatusSolicitacao } from '../../types/solicitacoes';
import { ColunaKanban } from '../ColunaKanban';
import { TempoNoStatus } from './TempoNoStatus';

const colunas: { titulo: string; aceita: (status: StatusSolicitacao) => boolean }[] = [
  { titulo: 'Enviada', aceita: (status) => status === 'RECEBIDA' },
  { titulo: 'Em análise', aceita: (status) => status === 'EM_ANALISE' },
  { titulo: 'Aguardando resposta', aceita: aguardaResposta },
  { titulo: 'Concluída', aceita: (status) => status === 'CONCLUIDA' },
  { titulo: 'Cancelada', aceita: (status) => status === 'CANCELADA_PELO_SOLICITANTE' },
];

export function KanbanMeusPedidos({ pedidos }: { pedidos: SolicitacaoResumo[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
      {colunas.map(({ titulo, aceita }) => (
        <ColunaKanban key={titulo} titulo={titulo} itens={pedidos.filter(({ status }) => aceita(status))} renderItem={(pedido) => (
          <li key={pedido.id} className="group relative cursor-pointer space-y-2 rounded-lg border border-outline bg-white p-3 text-sm transition-colors focus-within:border-primary hover:border-primary hover:shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-accent">#{pedido.id}</span>
              <span aria-hidden="true" className="inline-flex items-center gap-1 text-xs font-semibold text-primary opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                Visualizar pedido
                <ArrowRight size={13} />
              </span>
            </div>
            <Link to={caminhoDetalhePedido(pedido.id)} className="block font-semibold text-primary group-hover:underline after:absolute after:inset-0 after:rounded-lg focus:outline-none">
              {pedido.tipoDemandaNome}
            </Link>
            <p className="text-on-surface-muted">Prazo de atendimento: <time dateTime={pedido.prazoAtendimento}>{formatarData(pedido.prazoAtendimento)}</time></p>
            {pedido.status !== 'CONCLUIDA' && pedido.status !== 'CANCELADA_PELO_SOLICITANTE' && (
              <TempoNoStatus atualizadaEm={pedido.atualizadaEm} />
            )}
          </li>
        )} />
      ))}
    </div>
  );
}
