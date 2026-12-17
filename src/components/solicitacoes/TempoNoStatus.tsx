import { Clock } from 'lucide-react';
import { formatarDataHora, formatarTempoDecorrido } from '../../lib/datas';

interface TempoNoStatusProps {
  atualizadaEm: string;
  compacto?: boolean;
}

export function TempoNoStatus({ atualizadaEm, compacto = false }: TempoNoStatusProps) {
  const decorrido = formatarTempoDecorrido(atualizadaEm);

  return (
    <p
      className="flex w-fit items-center gap-1 text-xs text-on-surface-muted"
      title={`Neste status desde ${formatarDataHora(atualizadaEm)}`}
    >
      <Clock size={12} aria-hidden="true" className="shrink-0" />
      <time dateTime={atualizadaEm}>{compacto ? decorrido : `Neste status ${decorrido}`}</time>
    </p>
  );
}
