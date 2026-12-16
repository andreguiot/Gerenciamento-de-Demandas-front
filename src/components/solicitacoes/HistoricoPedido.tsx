import { formatarDataHora } from '../../lib/datas';
import type { baixarAnexoPedido } from '../../services/solicitacoes';
import type { AnexoSolicitacao, SolicitacaoDetalhe } from '../../types/solicitacoes';
import { AnexosPedido } from './AnexosPedido';
import { SecaoPedido } from './SecaoPedido';

export interface MovimentoPedido {
  chave: string;
  data: string;
  titulo: string;
  texto?: string | null;
  anexos?: AnexoSolicitacao[];
}

export function HistoricoPedido({ pedido, movimentosAdicionais = [], baixarAnexo }: {
  pedido: SolicitacaoDetalhe; movimentosAdicionais?: readonly MovimentoPedido[]; baixarAnexo?: typeof baixarAnexoPedido;
}) {
  const movimentos: MovimentoPedido[] = [
    { chave: 'abertura', data: pedido.criadaEm, titulo: 'Pedido aberto' },
    ...pedido.complementos.map((complemento) => ({
      chave: `complemento-${complemento.id}`,
      data: complemento.enviadoEm,
      titulo: 'Complemento enviado',
      texto: complemento.texto,
      anexos: complemento.anexos,
    })),
    ...movimentosAdicionais,
  ];
  if (pedido.canceladaEm) movimentos.push({ chave: 'cancelamento', data: pedido.canceladaEm, titulo: 'Pedido cancelado pelo solicitante' });
  if (pedido.atendimento) movimentos.push({ chave: 'conclusao', data: pedido.atendimento.concluidoEm, titulo: 'Pedido concluído pelo Jurídico' });
  movimentos.sort((a, b) => Date.parse(b.data) - Date.parse(a.data));

  return (
    <SecaoPedido titulo="Histórico de movimentações">
      <ol className="ml-2 space-y-5 border-l border-outline pl-5">
        {movimentos.map(({ chave, data, titulo, texto, anexos }) => (
          <li key={chave} className="relative space-y-2 text-sm before:absolute before:top-1.5 before:-left-[25px] before:size-2.5 before:rounded-full before:bg-primary">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <p className="font-semibold text-primary">{titulo}</p>
              <time dateTime={data} className="text-xs text-on-surface-muted">{formatarDataHora(data)}</time>
            </div>
            {texto && <p className="whitespace-pre-wrap wrap-break-word">{texto}</p>}
            {anexos && anexos.length > 0 && <AnexosPedido pedidoId={pedido.id} anexos={anexos} baixarAnexo={baixarAnexo} />}
          </li>
        ))}
      </ol>
    </SecaoPedido>
  );
}
