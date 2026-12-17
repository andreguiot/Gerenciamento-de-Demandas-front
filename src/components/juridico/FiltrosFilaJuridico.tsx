import type { FiltrosFilaJuridico as ValoresDosFiltros } from '../../types/filaJuridico';
import { FilterBar } from '../FilterBar';
import { Select } from '../ui/Controls';

interface FiltrosFilaJuridicoProps {
  filtros: ValoresDosFiltros;
  escopos: readonly { id: string; nome: string }[];
  onFiltros: (filtros: ValoresDosFiltros) => void;
}

export function FiltrosFilaJuridico({ filtros, escopos, onFiltros }: FiltrosFilaJuridicoProps) {
  return (
    <FilterBar
      label="Filtros da fila do Jurídico"
      search={{ label: 'Buscar por ID, tipo ou solicitante', value: filtros.busca, onChange: (busca) => onFiltros({ ...filtros, busca }) }}
    >
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={filtros.antecipados}
          onChange={({ currentTarget }) => onFiltros({ ...filtros, antecipados: currentTarget.checked })} />
        Apenas antecipados
      </label>
      <Select
        className="min-w-0 flex-1 basis-44"
        aria-label="Filtrar por escopo solicitante"
        value={filtros.escopoId}
        onChange={({ currentTarget }) => onFiltros({ ...filtros, escopoId: currentTarget.value })}
        disabled={escopos.length === 0}
      >
        <option value="">Todos os escopos</option>
        {escopos.map(({ id, nome }) => <option key={id} value={id}>{nome}</option>)}
      </Select>
    </FilterBar>
  );
}
