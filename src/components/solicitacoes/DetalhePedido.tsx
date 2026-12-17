import { useState } from 'react';
import { useAtualizacaoConversa } from '../../hooks/useAtualizacaoConversa';
import { consultarMeuPedido } from '../../services/solicitacoes';
import type { SolicitacaoDetalhe } from '../../types/solicitacoes';
import { PageHeader } from '../PageHeader';
import { AcoesPedido } from './AcoesPedido';
import { AnexosPedido } from './AnexosPedido';
import { ChecklistRespondido, DadosPedido } from './DadosPedido';
import { HistoricoPedido } from './HistoricoPedido';
import { SecaoPedido } from './SecaoPedido';
import { StatusPedido } from './StatusPedido';

export function DetalhePedido({ dadosIniciais, onRecarregar }: { dadosIniciais: SolicitacaoDetalhe; onRecarregar: () => void }) {
  const [pedido, setPedido] = useState(dadosIniciais);
  useAtualizacaoConversa(pedido, consultarMeuPedido, setPedido);

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <span className="font-mono text-sm font-semibold text-accent">Pedido #{pedido.id}</span>
        <StatusPedido solicitante status={pedido.status} />
        {pedido.status === 'AGUARDANDO_SOLICITANTE' && <span className="text-sm">Sua resposta é necessária.</span>}
        {pedido.status === 'AGUARDANDO_OUTRA_AREA' && <span className="text-sm">O Jurídico aguarda outra área.</span>}
      </div>
      <PageHeader title={pedido.tipoDemandaNome} />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(17rem,1fr)]">
        <div className="grid min-w-0 gap-5">
          <DadosPedido pedido={pedido} />
          <SecaoPedido titulo="Checklist de confirmação">
            <ChecklistRespondido respostas={pedido.respostasChecklist} />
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
