import { useState } from 'react';

export function usePaginacao<T>(itens: readonly T[], tamanho: number) {
  const [paginaSelecionada, setPagina] = useState(1);
  const totalPaginas = Math.max(1, Math.ceil(itens.length / tamanho));
  const pagina = Math.min(paginaSelecionada, totalPaginas);
  const inicio = (pagina - 1) * tamanho;
  return { pagina, totalPaginas, setPagina, itens: itens.slice(inicio, inicio + tamanho) };
}
