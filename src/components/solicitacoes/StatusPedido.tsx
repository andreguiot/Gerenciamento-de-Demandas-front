import { statusSolicitacao } from '../../data/statusSolicitacao';
import type { StatusSolicitacao } from '../../types/solicitacoes';
import { Badge } from '../ui/Badge';

export function StatusPedido({ status }: { status: StatusSolicitacao }) {
  const apresentacao = statusSolicitacao[status];

  return <Badge tone={apresentacao?.tom}>{apresentacao?.rotulo ?? status}</Badge>;
}
