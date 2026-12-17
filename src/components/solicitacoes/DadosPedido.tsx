import type { ReactNode } from 'react';
import { formatarCampoPedido, rotuloCampoPedido } from '../../data/camposPedido';
import { formatarData } from '../../lib/datas';
import type { SolicitacaoDetalhe } from '../../types/solicitacoes';
import { SecaoPedido } from './SecaoPedido';
import { Badge } from '../ui/Badge';

export function DadosPedido({ pedido, titulo = 'Dados enviados', children }: {
  pedido: SolicitacaoDetalhe; titulo?: string; children?: ReactNode;
}) {
  return (
    <SecaoPedido titulo={titulo}>
      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        {children}
        <div>
          <dt className="font-semibold text-primary">Data de abertura</dt>
          <dd><time dateTime={pedido.criadaEm}>{formatarData(pedido.criadaEm)}</time></dd>
        </div>
        <div>
          <dt className="font-semibold text-primary">Data desejada</dt>
          <dd>{pedido.dataLimite ? <time dateTime={pedido.dataLimite}>{formatarData(pedido.dataLimite)}</time> : 'Não informada'}</dd>
        </div>
        <div>
          <dt className="font-semibold text-primary">Prazo de atendimento</dt>
          <dd><time dateTime={pedido.prazoAtendimento}>{formatarData(pedido.prazoAtendimento)}</time></dd>
        </div>
        {Object.entries(pedido.dadosFormulario).map(([codigo, valor]) => (
          <div key={codigo} className="min-w-0">
            <dt className="font-semibold text-primary">{rotuloCampoPedido(codigo)}</dt>
            <dd className="whitespace-pre-wrap wrap-break-word">{formatarCampoPedido(codigo, valor)}</dd>
          </div>
        ))}
      </dl>
    </SecaoPedido>
  );
}

export function ChecklistRespondido({ respostas }: { respostas: SolicitacaoDetalhe['respostasChecklist'] }) {
  return respostas.length ? (
    <dl className="divide-y divide-outline text-sm">
      {respostas.map(({ codigo, texto, resposta }) => (
        <div key={codigo} className="flex items-baseline justify-between gap-3 py-2 first:pt-0 last:pb-0">
          <dt className="wrap-break-word">{texto}</dt>
          <dd><Badge tone={resposta ? 'success' : 'neutral'}>{resposta ? 'Sim' : 'Não'}</Badge></dd>
        </div>
      ))}
    </dl>
  ) : <p className="text-sm text-on-surface-muted">Sem respostas de checklist neste pedido.</p>;
}
