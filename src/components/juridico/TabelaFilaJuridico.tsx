import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { caminhoDemandaJuridica } from '../../data/papeis';
import { PrazoFila } from './PrazoFila';
import type { ItemFilaJuridico } from '../../types/filaJuridico';
import { DataTable } from '../DataTable';
import type { DataTableColumn, DataTableState } from '../DataTable';
import { Badge } from '../ui/Badge';
import { StatusPedido } from '../solicitacoes/StatusPedido';
import { TempoNoStatus } from '../solicitacoes/TempoNoStatus';

const colunas: readonly [DataTableColumn<ItemFilaJuridico>, ...DataTableColumn<ItemFilaJuridico>[]] = [
  {
    id: 'demanda', header: 'Chamado',
    cell: ({ id, tipoDemandaNome, escopoNome, solicitanteNome }) => (
      <div className="min-w-40 space-y-1">
        <Link to={caminhoDemandaJuridica(id)} className="font-semibold text-primary hover:underline">
          <span className="font-mono text-xs text-accent">#{id}</span> {tipoDemandaNome}
        </Link>
        <p className="text-xs text-on-surface-muted">{escopoNome} · {solicitanteNome}</p>
      </div>
    ),
  },
  { id: 'ordem', header: 'Posição', cell: ({ status, posicaoFila }) => status === 'CONCLUIDA' ? '—' : posicaoFila },
  {
    id: 'status', header: 'Status',
    cell: ({ status, atualizadaEm }) => (
      <div className="space-y-1">
        <StatusPedido status={status} />
        {status !== 'CONCLUIDA' && <TempoNoStatus atualizadaEm={atualizadaEm} compacto />}
      </div>
    ),
  },
  { id: 'prazo', header: 'Prazo de atendimento', cell: (item) => <PrazoFila item={item} /> },
  {
    id: 'ajuste', header: 'Ajuste na fila',
    cell: ({ ajusteFila }) => ajusteFila ? (
      <div className="max-w-56 space-y-1">
        <Badge tone={ajusteFila.antecipado ? 'warning' : 'neutral'}>{ajusteFila.antecipado ? 'Antecipado' : 'Ordem restaurada'}</Badge>
        <p className="wrap-break-word text-xs">{ajusteFila.motivo}</p>
        <p className="text-xs text-on-surface-muted">{ajusteFila.autor}</p>
      </div>
    ) : '—',
  },
  {
    id: 'acoes', header: 'Ações', align: 'end', nowrap: true,
    cell: ({ id }) => (
      <Link
        to={caminhoDemandaJuridica(id)}
        aria-label={`Visualizar pedido · chamado #${id}`}
        className="rounded-md px-2 py-1.5 font-semibold text-primary hover:bg-surface-subtle hover:underline"
      >
        Visualizar pedido
      </Link>
    ),
  },
];

interface TabelaFilaJuridicoProps {
  state: DataTableState<ItemFilaJuridico>;
  total: number;
  concluidas: boolean;
  toolbar?: ReactNode;
}

export function TabelaFilaJuridico({ state, total, concluidas, toolbar }: TabelaFilaJuridicoProps) {
  return (
    <DataTable
      caption={concluidas ? 'Chamados concluídos' : 'Chamados em aberto'}
      columns={colunas}
      state={state}
      rowKey={({ id }) => id}
      pageSize={6}
      toolbar={toolbar}
      emptyMessage={total > 0 ? 'Nenhum chamado corresponde aos filtros.'
        : concluidas ? 'Nenhum chamado concluído.' : 'Nenhum chamado em aberto.'}
      footer={state.status === 'ready' && (
        <p className="text-xs text-on-surface-muted">{state.rows.length} de {total} chamados</p>
      )}
    />
  );
}
