import { apresentarStatus, opcoesStatus } from '../../data/statusSolicitacao';
import type { StatusSolicitacao } from '../../types/solicitacoes';
import { FilterBar } from '../FilterBar';
import { Badge } from '../ui/Badge';
import { Select } from '../ui/Controls';

export type FiltroStatusPedido = StatusSolicitacao | '';

interface FiltrosMeusPedidosProps {
  busca: string;
  filtro: FiltroStatusPedido;
  tipoSelecionado: string;
  tipos: readonly { id: string; nome: string }[];
  pendentes: number | null;
  onBusca: (valor: string) => void;
  onFiltro: (filtro: FiltroStatusPedido) => void;
  onTipo: (tipo: string) => void;
}

export function FiltrosMeusPedidos({
  busca, filtro, tipoSelecionado, tipos, pendentes, onBusca, onFiltro, onTipo,
}: FiltrosMeusPedidosProps) {
  return (
    <FilterBar
      label="Filtros de pedidos"
      search={{ label: 'Buscar por ID ou tipo de chamado', value: busca, onChange: onBusca }}
      summary={pendentes !== null && (
          <Badge tone={pendentes > 0 ? 'warning' : 'neutral'}>
            {pendentes === 1 ? '1 pedido aguarda seu complemento' : `${pendentes} pedidos aguardam seu complemento`}
          </Badge>
      )}
    >
      <div className="min-w-0 flex-1 basis-40">
        <Select
          aria-label="Filtrar por status"
          value={filtro}
          onChange={(event) => {
            const valor = event.currentTarget.value;
            onFiltro(opcoesStatus.find((status) => status === valor) ?? '');
          }}
        >
          <option value="">Todos os status</option>
          {opcoesStatus.map((status) => (
            <option key={status} value={status}>{apresentarStatus(status, true).rotulo}</option>
          ))}
        </Select>
      </div>
      <div className="min-w-0 flex-1 basis-40">
        <Select
          aria-label="Filtrar por tipo de chamado"
          value={tipoSelecionado}
          disabled={tipos.length === 0}
          onChange={(event) => onTipo(event.currentTarget.value)}
        >
          <option value="">Todos os tipos</option>
          {tipos.map(({ id, nome }) => <option key={id} value={id}>{nome}</option>)}
        </Select>
      </div>
    </FilterBar>
  );
}
