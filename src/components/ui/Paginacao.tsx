import { Button } from './Button';

interface PaginacaoProps {
  label: string;
  pagina: number;
  totalPaginas: number;
  setPagina: (pagina: number) => void;
  sempreVisivel?: boolean;
}

export function Paginacao({ label, pagina, totalPaginas, setPagina, sempreVisivel = false }: PaginacaoProps) {
  if (totalPaginas <= 1 && !sempreVisivel) return null;
  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <Button variant="secondary" disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>
        Anterior
      </Button>
      <span role="status">Página {pagina} de {totalPaginas}</span>
      <Button variant="secondary" disabled={pagina === totalPaginas} onClick={() => setPagina(pagina + 1)}>
        Próxima
      </Button>
    </nav>
  );
}
