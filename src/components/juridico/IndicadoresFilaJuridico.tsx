import type { ItemFilaJuridico } from '../../types/filaJuridico';

export function IndicadoresFilaJuridico({ itens }: { itens: readonly ItemFilaJuridico[] }) {
  const indicadores = [
    { rotulo: 'Total na fila', total: itens.length, cor: 'text-primary' },
    { rotulo: 'Aguardando priorização', total: itens.filter(({ prioridade }) => prioridade === null).length, cor: 'text-accent' },
    { rotulo: 'Em análise', total: itens.filter(({ status }) => status === 'EM_ANALISE').length, cor: 'text-primary' },
    {
      rotulo: 'Aguardando solicitante ou outra área',
      total: itens.filter(({ status }) => status === 'AGUARDANDO_SOLICITANTE' || status === 'AGUARDANDO_OUTRA_AREA').length,
      cor: 'text-accent',
    },
  ];

  return (
    <dl aria-label="Resumo da fila geral" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {indicadores.map(({ rotulo, total, cor }) => (
        <div key={rotulo} className="flex min-h-24 flex-col justify-between gap-2 rounded-xl border border-outline bg-white p-4">
          <dt className="text-sm font-semibold text-on-surface-muted">{rotulo}</dt>
          <dd className={`font-heading text-2xl tabular-nums ${cor}`}>{total}</dd>
        </div>
      ))}
    </dl>
  );
}
