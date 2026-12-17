import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { DragEventHandler, ReactNode } from 'react';
import { usePaginacao } from '../hooks/usePaginacao';

export function ColunaKanban<T>({ titulo, itens, renderItem, onDragOver, onDrop }: {
  titulo: string;
  itens: T[];
  renderItem: (item: T) => ReactNode;
  onDragOver?: DragEventHandler<HTMLElement>;
  onDrop?: DragEventHandler<HTMLElement>;
}) {
  const tamanhoPagina = 4;
  const paginacao = usePaginacao(itens, tamanhoPagina);
  const inicio = itens.length ? (paginacao.pagina - 1) * tamanhoPagina + 1 : 0;
  const fim = Math.min(paginacao.pagina * tamanhoPagina, itens.length);
  return (
    <section aria-label={titulo} onDragOver={onDragOver} onDrop={onDrop} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-outline bg-surface-subtle">
      <header className="flex items-center justify-between gap-2 border-b border-[#70503d] bg-[#70503d] p-4">
        <h2 className="font-heading text-lg text-stone-100">{titulo}</h2>
        <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-stone-100">{itens.length}</span>
      </header>
      <ul className="flex-1 space-y-3 p-3">
        {paginacao.itens.map(renderItem)}
        {itens.length === 0 && <li className="p-3 text-sm text-on-surface-muted">Nenhum chamado nesta etapa.</li>}
      </ul>
      <nav aria-label={`Paginação: ${titulo}`} className="flex items-center justify-between border-t border-outline px-3 py-2 text-xs text-on-surface-muted">
        <span aria-live="polite">{inicio}–{fim} de {itens.length}</span>
        <div className="flex items-center gap-1 font-semibold text-primary">
          <button type="button" aria-label="Página anterior" disabled={paginacao.pagina === 1} onClick={() => paginacao.setPagina(paginacao.pagina - 1)} className="grid size-9 place-items-center rounded hover:bg-white disabled:opacity-30"><ChevronLeft size={16} aria-hidden="true" /></button>
          <span aria-live="polite">{paginacao.pagina} / {paginacao.totalPaginas}</span>
          <button type="button" aria-label="Próxima página" disabled={paginacao.pagina === paginacao.totalPaginas} onClick={() => paginacao.setPagina(paginacao.pagina + 1)} className="grid size-9 place-items-center rounded hover:bg-white disabled:opacity-30"><ChevronRight size={16} aria-hidden="true" /></button>
        </div>
      </nav>
    </section>
  );
}
