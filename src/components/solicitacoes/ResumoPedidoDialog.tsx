import { isAxiosError } from 'axios';
import { useCallback, useEffect, useRef } from 'react';
import { useConsulta } from '../../hooks/useConsulta';
import { formatarData } from '../../lib/datas';
import { consultarMeuPedido } from '../../services/solicitacoes';
import type { SolicitacaoResumo } from '../../types/solicitacoes';
import { Button } from '../ui/Button';
import { StatusPedido } from './StatusPedido';

interface ResumoPedidoDialogProps {
  pedido: SolicitacaoResumo;
  onClose: () => void;
}

export function ResumoPedidoDialog({ pedido, onClose }: ResumoPedidoDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const carregar = useCallback((signal: AbortSignal) => consultarMeuPedido(pedido.id, signal), [pedido.id]);
  const { resultado, recarregar } = useConsulta(carregar);
  const pedidoAtual = resultado.status === 'ready' ? resultado.data : pedido;
  const foraDoEscopo = resultado.status === 'error' && isAxiosError(resultado.error)
    && [403, 404].includes(resultado.error.response?.status ?? 0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="titulo-resumo-pedido"
      onClose={onClose}
      className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-xl border border-outline bg-white p-6 text-on-surface shadow-xl backdrop:bg-primary/50"
    >
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="titulo-resumo-pedido" className="font-heading text-xl">Pedido #{pedido.id}</h2>
        <form method="dialog">
          <Button type="submit" variant="secondary">Fechar</Button>
        </form>
      </header>

      {!foraDoEscopo && (
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div className="col-span-2">
            <dt className="font-semibold">Tipo de demanda</dt>
            <dd>{pedidoAtual.tipoDemandaNome}</dd>
          </div>
          <div className="col-span-2">
            <dt className="mb-1 font-semibold">Status</dt>
            <dd><StatusPedido status={pedidoAtual.status} /></dd>
          </div>
          <div>
            <dt className="font-semibold">Abertura</dt>
            <dd><time dateTime={pedidoAtual.criadaEm}>{formatarData(pedidoAtual.criadaEm)}</time></dd>
          </div>
          <div>
            <dt className="font-semibold">Prazo solicitado</dt>
            <dd>{pedidoAtual.dataLimite
              ? <time dateTime={pedidoAtual.dataLimite}>{formatarData(pedidoAtual.dataLimite)}</time>
              : 'Sem prazo'}</dd>
          </div>
        </dl>
      )}

      {resultado.status === 'loading' && <p role="status" className="mt-4 text-sm">Carregando detalhes…</p>}
      {resultado.status === 'error' && (
        <div className="mt-4 space-y-3 text-sm">
          <p role="alert">{foraDoEscopo
            ? 'Este pedido não está disponível para a sua conta.'
            : 'Não foi possível carregar os detalhes.'}</p>
          {!foraDoEscopo && <Button variant="secondary" onClick={recarregar}>Tentar novamente</Button>}
        </div>
      )}
      {resultado.status === 'ready' && (
        <div className="space-y-4 text-sm">
          {resultado.data.pendencia && (
            <section className="mt-5 rounded-md border border-outline bg-surface-subtle p-3">
              <h3 className="font-semibold">Pendência</h3>
              <p className="whitespace-pre-wrap wrap-break-word">{resultado.data.pendencia}</p>
            </section>
          )}
          {resultado.data.atendimento && (
            <section className="mt-5 rounded-md border border-outline bg-surface-subtle p-3">
              <h3 className="font-semibold">Resposta do Jurídico</h3>
              <p className="whitespace-pre-wrap wrap-break-word">{resultado.data.atendimento.respostaFinal}</p>
            </section>
          )}
        </div>
      )}
    </dialog>
  );
}
