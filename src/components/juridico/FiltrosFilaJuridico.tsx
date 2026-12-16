import { opcoesPrioridade, prioridadeFila, statusFila } from '../../data/filaJuridico';
import { statusSolicitacao } from '../../data/statusSolicitacao';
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
      <Select
        className="min-w-0 flex-1 basis-44"
        aria-label="Filtrar por prioridade"
        value={filtros.prioridade}
        onChange={({ currentTarget }) => {
          const valor = currentTarget.value;
          const prioridade = valor === 'SEM_PRIORIDADE' ? valor : opcoesPrioridade.find((nivel) => nivel === valor) ?? '';
          onFiltros({ ...filtros, prioridade });
        }}
      >
        <option value="">Todas as prioridades</option>
        <option value="SEM_PRIORIDADE">Aguardando priorização</option>
        {opcoesPrioridade.map((nivel) => <option key={nivel} value={nivel}>{prioridadeFila[nivel].rotulo}</option>)}
      </Select>
      <Select
        className="min-w-0 flex-1 basis-44"
        aria-label="Filtrar por status"
        value={filtros.status}
        onChange={({ currentTarget }) => {
          const status = statusFila.find((item) => item === currentTarget.value) ?? '';
          onFiltros({ ...filtros, status });
        }}
      >
        <option value="">Todos os status</option>
        {statusFila.map((status) => <option key={status} value={status}>{statusSolicitacao[status].rotulo}</option>)}
      </Select>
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
