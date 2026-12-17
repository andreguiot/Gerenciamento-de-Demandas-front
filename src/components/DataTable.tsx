import { useId } from 'react';
import { usePaginacao } from '../hooks/usePaginacao';
import { Paginacao } from './ui/Paginacao';
import type { Key, ReactNode } from 'react';

export interface DataTableColumn<Row> {
  id: string;
  header: string;
  cell: (row: Row) => ReactNode;
  align?: 'start' | 'end';
  nowrap?: boolean;
}

export type DataTableState<Row> =
  | { status: 'loading' }
  | { status: 'error'; message: string; retry?: ReactNode }
  | { status: 'ready'; rows: readonly Row[] };

interface DataTableProps<Row> {
  caption: string;
  columns: readonly [DataTableColumn<Row>, ...DataTableColumn<Row>[]];
  state: DataTableState<Row>;
  rowKey: (row: Row) => Key;
  emptyMessage?: string;
  toolbar?: ReactNode;
  footer?: ReactNode;
  pageSize?: number;
}

export function DataTable<Row>({
  caption,
  columns,
  state,
  rowKey,
  emptyMessage = 'Nenhum resultado encontrado.',
  toolbar,
  footer,
  pageSize = 10,
}: DataTableProps<Row>) {
  const captionId = useId();
  const paginacao = usePaginacao(state.status === 'ready' ? state.rows : [], pageSize);
  const rows = paginacao.itens;
  const message = state.status === 'loading' ? 'Carregando…'
    : state.status === 'error' ? state.message : emptyMessage;

  return (
    <div className="overflow-hidden rounded-xl border border-outline bg-white">
      {toolbar && <div className="border-b border-outline p-4">{toolbar}</div>}
      <div
        role="region"
        aria-labelledby={captionId}
        tabIndex={0}
        className="overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      >
        <table className="w-full border-collapse text-sm">
          <caption id={captionId} className="sr-only">{caption}</caption>
          <thead className="bg-surface-subtle text-on-surface-muted">
            <tr>
              {columns.map((column) => (
                <th key={column.id} scope="col" className={cellClass(column)}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline">
            {rows.map((row) => (
              <tr key={rowKey(row)} className="hover:bg-surface-subtle">
                {columns.map((column) => (
                  <td key={column.id} className={cellClass(column)}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-on-surface-muted">
                  <p role={state.status === 'error' ? 'alert' : 'status'}>{message}</p>
                  {state.status === 'error' && state.retry && <div className="mt-3">{state.retry}</div>}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {state.status === 'ready' && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline px-4 py-2">
          {footer}
          <Paginacao
            label={`Paginação: ${caption}`}
            pagina={paginacao.pagina}
            totalPaginas={paginacao.totalPaginas}
            totalItens={state.rows.length}
            tamanhoPagina={pageSize}
            setPagina={paginacao.setPagina}
            className={footer ? '' : 'w-full'}
          />
        </div>
      )}
    </div>
  );
}

function cellClass({ align, nowrap }: Pick<DataTableColumn<unknown>, 'align' | 'nowrap'>) {
  const alignment = align === 'end' ? 'text-end' : 'text-start';
  return `px-4 py-3 align-middle ${alignment} ${nowrap ? 'whitespace-nowrap' : ''}`;
}
