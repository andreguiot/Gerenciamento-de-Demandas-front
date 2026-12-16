import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { prazoFila, prioridadeFila } from '../../data/filaJuridico';
import { caminhoDemandaJuridica } from '../../data/papeis';
import { formatarData, formatarDataHora } from '../../lib/datas';
import type { ItemFilaJuridico } from '../../types/filaJuridico';
import { DataTable } from '../DataTable';
import type { DataTableColumn, DataTableState } from '../DataTable';
import { StatusPedido } from '../solicitacoes/StatusPedido';
import { Badge } from '../ui/Badge';

const formatoHoras = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

const colunas: readonly [DataTableColumn<ItemFilaJuridico>, ...DataTableColumn<ItemFilaJuridico>[]] = [
  {
    id: 'prioridade', header: 'Prioridade / Ordem', nowrap: true,
    cell: ({ prioridade, ordemNoNivel }) => {
      if (prioridade === null) return <Badge tone="warning">Aguardando priorização</Badge>;
      const nivel = prioridadeFila[prioridade];
      return (
        <div className="space-y-1">
          <Badge tone={nivel.tom}>{nivel.rotulo}</Badge>
          {ordemNoNivel !== null && <p className="text-xs text-on-surface-muted">Posição {ordemNoNivel} no nível</p>}
        </div>
      );
    },
  },
  {
    id: 'esforco', header: 'Esforço', nowrap: true,
    cell: ({ esforcoEstimadoHoras }) => esforcoEstimadoHoras === null ? '—' : `${formatoHoras.format(esforcoEstimadoHoras)} h`,
  },
  {
    id: 'demanda', header: 'Demanda',
    cell: ({ id, tipoDemandaNome, criadaEm }) => (
      <div className="min-w-40 space-y-1">
        <p className="font-mono text-xs font-semibold text-accent">#{id}</p>
        <p className="font-semibold">{tipoDemandaNome}</p>
        <p className="text-xs text-on-surface-muted">Abertura em <time dateTime={criadaEm}>{formatarData(criadaEm)}</time></p>
      </div>
    ),
  },
  {
    id: 'escopo', header: 'Escopo solicitante',
    cell: ({ escopoNome, solicitanteNome }) => (
      <div className="min-w-28">
        <p className="font-semibold">{escopoNome}</p>
        <p className="text-xs text-on-surface-muted">{solicitanteNome}</p>
      </div>
    ),
  },
  {
    id: 'prazo', header: 'Prazo solicitado', nowrap: true,
    cell: ({ dataLimite, situacaoPrazo }) => {
      const prazo = prazoFila[situacaoPrazo];
      return dataLimite ? (
        <div className="space-y-1">
          <time dateTime={dataLimite}>{formatarData(dataLimite)}</time>
          {'tom' in prazo && <div><Badge tone={prazo.tom}>{prazo.rotulo}</Badge></div>}
        </div>
      ) : prazo.rotulo;
    },
  },
  { id: 'status', header: 'Status', cell: ({ status }) => <StatusPedido status={status} /> },
  {
    id: 'justificativa', header: 'Justificativa',
    cell: ({ id, justificativa, priorizadaEm }) => justificativa ? (
      <details className="w-36 space-y-2 sm:w-44">
        <summary className="cursor-pointer rounded font-semibold text-primary hover:underline" aria-label={`Ver justificativa da demanda ${id}`}>
          Ver motivo
        </summary>
        <p className="whitespace-pre-wrap wrap-break-word">{justificativa}</p>
        {priorizadaEm && <time dateTime={priorizadaEm} className="text-xs text-on-surface-muted">{formatarDataHora(priorizadaEm)}</time>}
      </details>
    ) : '—',
  },
  {
    id: 'acoes', header: 'Ações', align: 'end', nowrap: true,
    cell: ({ id, prioridade }) => (
      <Link
        to={caminhoDemandaJuridica(id)}
        aria-label={`${prioridade === null ? 'Priorizar' : 'Ver'} demanda ${id}`}
        className="inline-flex rounded-md px-2 py-1.5 font-semibold text-primary hover:bg-surface-subtle hover:underline"
      >
        {prioridade === null ? 'Priorizar' : 'Ver detalhes'}
      </Link>
    ),
  },
];

interface TabelaFilaJuridicoProps {
  state: DataTableState<ItemFilaJuridico>;
  total: number;
  toolbar?: ReactNode;
}

export function TabelaFilaJuridico({ state, total, toolbar }: TabelaFilaJuridicoProps) {
  return (
    <DataTable
      caption="Fila de demandas jurídicas"
      columns={colunas}
      state={state}
      rowKey={({ id }) => id}
      toolbar={toolbar}
      emptyMessage={total === 0 ? 'Nenhuma demanda em aberto na fila.' : 'Nenhuma demanda corresponde aos filtros selecionados.'}
      footer={state.status === 'ready' && (
        <div className="flex flex-wrap justify-between gap-2 text-sm text-on-surface-muted">
          <p role="status">Exibindo {state.rows.length} de {total} {total === 1 ? 'demanda' : 'demandas'}</p>
          <p>Ordem de atendimento de P1 a P4, seguida das demandas sem prioridade.</p>
        </div>
      )}
    />
  );
}
