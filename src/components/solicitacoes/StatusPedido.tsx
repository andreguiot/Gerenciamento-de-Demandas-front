import { apresentarStatus } from '../../data/statusSolicitacao';
import type { StatusSolicitacao } from '../../types/solicitacoes';
import { Badge } from '../ui/Badge';

export function StatusPedido({ status, solicitante }: { status: StatusSolicitacao; solicitante?: boolean }) {
  const apresentacao = apresentarStatus(status, solicitante);

  return <Badge tone={apresentacao?.tom}>{apresentacao?.rotulo ?? status}</Badge>;
}
