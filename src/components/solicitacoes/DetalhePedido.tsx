import { useState } from 'react';
import { formatarCampoPedido, rotuloCampoPedido } from '../../data/camposPedido';
import { formatarData } from '../../lib/datas';
import type { SolicitacaoDetalhe } from '../../types/solicitacoes';
import { PageHeader } from '../PageHeader';
import { Badge } from '../ui/Badge';
import { AcoesPedido } from './AcoesPedido';
import { AnexosPedido } from './AnexosPedido';
import { HistoricoPedido } from './HistoricoPedido';
import { SecaoPedido } from './SecaoPedido';
import { StatusPedido } from './StatusPedido';

export function DetalhePedido({ dadosIniciais, onRecarregar }: { dadosIniciais: SolicitacaoDetalhe; onRecarregar: () => void }) {
  const [pedido, setPedido] = useState(dadosIniciais);

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <span className="font-mono text-sm font-semibold text-accent">Pedido #{pedido.id}</span>
        <StatusPedido status={pedido.status} />
      </div>
      <PageHeader title={pedido.tipoDemandaNome} />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(17rem,1fr)]">
        <div className="grid min-w-0 gap-5">
          <SecaoPedido titulo="Dados enviados">
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-semibold text-primary">Data de abertura</dt>
                <dd><time dateTime={pedido.criadaEm}>{formatarData(pedido.criadaEm)}</time></dd>
              </div>
              <div>
                <dt className="font-semibold text-primary">Prazo solicitado</dt>
                <dd>{pedido.dataLimite ? <time dateTime={pedido.dataLimite}>{formatarData(pedido.dataLimite)}</time> : 'Sem prazo'}</dd>
              </div>
              {Object.entries(pedido.dadosFormulario).map(([codigo, valor]) => (
                <div key={codigo} className="min-w-0">
                  <dt className="font-semibold text-primary">{rotuloCampoPedido(codigo)}</dt>
                  <dd className="whitespace-pre-wrap wrap-break-word">{formatarCampoPedido(codigo, valor)}</dd>
                </div>
              ))}
            </dl>
          </SecaoPedido>
          <SecaoPedido titulo="Checklist de confirmação">
            {pedido.respostasChecklist.length ? (
              <dl className="divide-y divide-outline text-sm">
                {pedido.respostasChecklist.map(({ codigo, texto, resposta }) => (
                  <div key={codigo} className="flex items-baseline justify-between gap-3 py-2 first:pt-0 last:pb-0">
                    <dt className="wrap-break-word">{texto}</dt>
                    <dd><Badge tone={resposta ? 'success' : 'neutral'}>{resposta ? 'Sim' : 'Não'}</Badge></dd>
                  </div>
                ))}
              </dl>
            ) : <p className="text-sm text-on-surface-muted">Sem respostas de checklist neste pedido.</p>}
          </SecaoPedido>
          <SecaoPedido titulo="Anexos para download">
            {pedido.anexos.length > 0 ? <AnexosPedido pedidoId={pedido.id} anexos={pedido.anexos} />
              : <p className="text-sm text-on-surface-muted">Nenhum arquivo enviado na abertura.</p>}
          </SecaoPedido>
          <HistoricoPedido pedido={pedido} />
        </div>
        <aside aria-label="Andamento e ações do pedido" className="space-y-4 lg:row-start-1 lg:col-start-2">
          <AcoesPedido pedido={pedido} onAtualizar={setPedido} onRecarregar={onRecarregar} />
        </aside>
      </div>
    </>
  );
}
