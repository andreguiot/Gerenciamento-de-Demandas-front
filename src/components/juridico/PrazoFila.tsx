import { prazoFila } from '../../data/filaJuridico';
import { formatarData } from '../../lib/datas';
import type { ItemFilaJuridico } from '../../types/filaJuridico';
import { Badge } from '../ui/Badge';

export function PrazoFila({ item }: { item: ItemFilaJuridico }) {
  const prazo = prazoFila[item.situacaoPrazo];
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <time dateTime={item.prazoAtendimento}>{formatarData(item.prazoAtendimento)}</time>
        {item.status !== 'CONCLUIDA' && 'tom' in prazo && <Badge tone={prazo.tom}>{prazo.rotulo}</Badge>}
      </div>
      {item.dataLimite && (
        <p className="text-xs text-on-surface-muted">
          Data desejada: {formatarData(item.dataLimite)}
          {item.dataLimite < item.prazoAtendimento && ' · antes do prazo de atendimento'}
        </p>
      )}
    </div>
  );
}
