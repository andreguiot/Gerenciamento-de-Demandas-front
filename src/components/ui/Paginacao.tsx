import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginacaoProps {
  label: string;
  pagina: number;
  totalPaginas: number;
  totalItens: number;
  tamanhoPagina: number;
  setPagina: (pagina: number) => void;
  sempreVisivel?: boolean;
  className?: string;
}

export function Paginacao({
  label,
  pagina,
  totalPaginas,
  totalItens,
  tamanhoPagina,
  setPagina,
  sempreVisivel = true,
  className = '',
}: PaginacaoProps) {
  if (totalPaginas <= 1 && !sempreVisivel) return null;
  const inicio = totalItens ? (pagina - 1) * tamanhoPagina + 1 : 0;
  const fim = Math.min(pagina * tamanhoPagina, totalItens);

  return (
    <nav aria-label={label} className={`flex items-center justify-between gap-3 text-xs text-on-surface-muted ${className}`}>
      <span aria-live="polite">{inicio}–{fim} de {totalItens}</span>
      <div className="flex items-center gap-1 font-semibold text-primary">
        <button
          type="button"
          aria-label="Página anterior"
          disabled={pagina === 1}
          onClick={() => setPagina(pagina - 1)}
          className="grid size-9 place-items-center rounded hover:bg-surface-subtle disabled:cursor-default disabled:opacity-30"
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <span aria-live="polite">{pagina} / {totalPaginas}</span>
        <button
          type="button"
          aria-label="Próxima página"
          disabled={pagina === totalPaginas}
          onClick={() => setPagina(pagina + 1)}
          className="grid size-9 place-items-center rounded hover:bg-surface-subtle disabled:cursor-default disabled:opacity-30"
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
