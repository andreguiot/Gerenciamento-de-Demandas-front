import { Link } from 'react-router-dom';
import { caminhoDetalhePedido } from '../../data/papeis';
import { formatarData } from '../../lib/datas';
import type { SolicitacaoResumo } from '../../types/solicitacoes';
import { DataTable } from '../DataTable';
import type { DataTableColumn, DataTableState } from '../DataTable';
import { StatusPedido } from './StatusPedido';

interface TabelaMeusPedidosProps {
  state: DataTableState<SolicitacaoResumo>;
  total: number;
  emptyMessage: string;
}

export function TabelaMeusPedidos({ state, total, emptyMessage }: TabelaMeusPedidosProps) {
  const colunas: readonly [DataTableColumn<SolicitacaoResumo>, ...DataTableColumn<SolicitacaoResumo>[]] = [
    {
      id: 'id', header: 'ID do pedido', nowrap: true,
      cell: ({ id }) => <span className="font-mono font-semibold text-accent">#{id}</span>,
    },
    {
      id: 'tipo', header: 'Tipo de chamado',
      cell: ({ tipoDemandaNome }) => <span className="font-semibold">{tipoDemandaNome}</span>,
    },
    { id: 'status', header: 'Status', cell: ({ status }) => <StatusPedido solicitante status={status} /> },
    {
      id: 'abertura', header: 'Abertura', nowrap: true,
      cell: ({ criadaEm }) => <time dateTime={criadaEm}>{formatarData(criadaEm)}</time>,
    },
    {
      id: 'prazo', header: 'Prazo de atendimento', nowrap: true,
      cell: ({ prazoAtendimento }) => <time dateTime={prazoAtendimento}>{formatarData(prazoAtendimento)}</time>,
    },
    {
      id: 'acoes', header: 'Ações', align: 'end', nowrap: true,
      cell: (pedido) => (
        <Link
          to={caminhoDetalhePedido(pedido.id)}
          aria-label={`Visualizar pedido ${pedido.id}`}
          className="rounded px-2 py-1.5 font-semibold text-primary hover:bg-surface-subtle hover:underline"
        >
          Visualizar pedido
        </Link>
      ),
    },
  ];

  return (
    <DataTable
      caption="Lista de meus pedidos"
      columns={colunas}
      state={state}
      rowKey={({ id }) => id}
      pageSize={6}
      emptyMessage={emptyMessage}
      footer={state.status === 'ready' && (
        <p role="status" className="text-xs text-on-surface-muted">
          {state.rows.length} de {total} {total === 1 ? 'pedido' : 'pedidos'}
        </p>
      )}
    />
  );
}
