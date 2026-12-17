import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { formatarDataHora } from '../../lib/datas';
import type { baixarAnexoPedido } from '../../services/solicitacoes';
import type { SolicitacaoDetalhe } from '../../types/solicitacoes';
import { AnexosPedido } from './AnexosPedido';
import { SecaoPedido } from './SecaoPedido';

export function ConversaPedido({ pedido, baixarAnexo, children }: {
  pedido: SolicitacaoDetalhe;
  baixarAnexo?: typeof baixarAnexoPedido;
  children?: ReactNode;
}) {
  const { hash, key } = useLocation();
  const conversa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (hash === '#conversa') {
      conversa.current?.focus({ preventScroll: true });
      conversa.current?.scrollIntoView({ block: 'start' });
    }
  }, [hash, key]);

  const mensagens = [
    ...(pedido.mensagensJuridico ?? []).map((item) => ({
      ...item, chave: `juridico-${item.id}`, autor: 'Jurídico', anexos: [],
    })),
    ...pedido.complementos.map((item) => ({
      ...item, chave: `solicitante-${item.id}`, autor: 'Solicitante',
    })),
  ].sort((a, b) => Date.parse(a.enviadoEm) - Date.parse(b.enviadoEm));

  return (
    <div id="conversa" ref={conversa} tabIndex={-1} className="scroll-mt-4">
      <SecaoPedido titulo="Conversa do ticket">
        {mensagens.length === 0 ? <p className="text-sm text-on-surface-muted">Ainda não há mensagens.</p> : (
          <ol className="space-y-3">
            {mensagens.map(({ chave, autor, texto, enviadoEm, anexos }) => (
              <li key={chave} className={`w-fit max-w-full space-y-2 rounded-lg border border-outline p-3 text-sm ${autor === 'Jurídico' ? 'bg-surface-subtle' : 'ml-auto bg-white'}`}>
                <p className="flex flex-wrap gap-x-3">
                  <span className="font-semibold text-primary">{autor}</span>
                  <time dateTime={enviadoEm} className="text-on-surface-muted">{formatarDataHora(enviadoEm)}</time>
                </p>
                {texto && <p className="whitespace-pre-wrap wrap-break-word">{texto}</p>}
                {anexos.length > 0 && <AnexosPedido pedidoId={pedido.id} anexos={anexos} baixarAnexo={baixarAnexo} />}
              </li>
            ))}
          </ol>
        )}
        {children}
      </SecaoPedido>
    </div>
  );
}
