import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { prazoFila, prioridadeFila } from '../../data/filaJuridico';
import { caminhoDemandaJuridica } from '../../data/papeis';
import { formatarData } from '../../lib/datas';
import type { ItemFilaJuridico } from '../../types/filaJuridico';
import { DataTable } from '../DataTable';
import type { DataTableColumn, DataTableState } from '../DataTable';
import { Badge } from '../ui/Badge';

const colunas: readonly [DataTableColumn<ItemFilaJuridico>, ...DataTableColumn<ItemFilaJuridico>[]] = [
  {
    id: 'demanda', header: 'Demanda',
    cell: ({ id, tipoDemandaNome, escopoNome, solicitanteNome }) => (
      <div className="min-w-40 space-y-1">
        <Link to={caminhoDemandaJuridica(id)} className="font-semibold text-primary hover:underline">
          <span className="font-mono text-xs text-accent">#{id}</span> {tipoDemandaNome}
        </Link>
        <p className="text-xs text-on-surface-muted">{escopoNome} · {solicitanteNome}</p>
      </div>
    ),
  },
  {
    id: 'prioridade', header: 'Prioridade', nowrap: true,
    cell: ({ prioridade }) => prioridade
      ? <Badge tone={prioridadeFila[prioridade].tom}>{prioridadeFila[prioridade].rotulo}</Badge>
      : <Badge tone="warning">Sem prioridade</Badge>,
  },
  { id: 'ordem', header: 'Posição no nível', cell: ({ ordemNoNivel }) => ordemNoNivel ?? '—' },
  {
    id: 'prazo', header: 'Prazo solicitado',
    cell: ({ dataLimite, situacaoPrazo, status }) => {
      if (!dataLimite) return 'Sem prazo';
      const prazo = prazoFila[situacaoPrazo];
      return (
        <div className="flex flex-wrap items-center gap-2">
          <time dateTime={dataLimite}>{formatarData(dataLimite)}</time>
          {status !== 'CONCLUIDA' && 'tom' in prazo && <Badge tone={prazo.tom}>{prazo.rotulo}</Badge>}
        </div>
      );
    },
  },
  {
    id: 'acoes', header: 'Ações', align: 'end', nowrap: true,
    cell: ({ id, prioridade, status }) => {
      const rotulo = status === 'CONCLUIDA' ? 'Ver detalhes' : prioridade ? 'Ajustar prioridade' : 'Priorizar';
      return (
        <Link
          to={caminhoDemandaJuridica(id) + (status === 'CONCLUIDA' ? '' : '#tratamento')}
          aria-label={`${rotulo} · demanda #${id}`}
          className="rounded-md px-2 py-1.5 font-semibold text-primary hover:bg-surface-subtle hover:underline"
        >
          {rotulo}
        </Link>
      );
    },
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
      caption={concluidas ? 'Demandas concluídas' : 'Demandas em análise'}
      columns={colunas}
      state={state}
      rowKey={({ id }) => id}
      toolbar={toolbar}
      emptyMessage={total > 0 ? 'Nenhuma demanda corresponde aos filtros.'
        : concluidas ? 'Nenhuma demanda concluída.' : 'Nenhuma demanda em análise.'}
      footer={state.status === 'ready' && (
        <p className="text-sm text-on-surface-muted">{state.rows.length} de {total} demandas</p>
      )}
    />
  );
}
