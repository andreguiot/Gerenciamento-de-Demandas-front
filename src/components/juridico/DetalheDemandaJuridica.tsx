import { Play, RefreshCw } from 'lucide-react';
import { statusFila } from '../../data/filaJuridico';
import { useFocoFragmento } from '../../hooks/useFocoFragmento';
import { useTratamentoJuridico } from '../../hooks/useTratamentoJuridico';
import { useAtualizacaoConversa } from '../../hooks/useAtualizacaoConversa';
import { baixarAnexoJuridico, consultarDemandaJuridica, encerrarConversa, iniciarAnaliseJuridica } from '../../services/demandaJuridica';
import type { DemandaJuridica } from '../../types/demandaJuridica';
import { PageHeader } from '../PageHeader';
import { AnexosPedido } from '../solicitacoes/AnexosPedido';
import { ChecklistRespondido, DadosPedido } from '../solicitacoes/DadosPedido';
import { ConversaPedido } from '../solicitacoes/ConversaPedido';
import { HistoricoPedido } from '../solicitacoes/HistoricoPedido';
import type { MovimentoPedido } from '../solicitacoes/HistoricoPedido';
import { SecaoPedido } from '../solicitacoes/SecaoPedido';
import { StatusPedido } from '../solicitacoes/StatusPedido';
import { Button } from '../ui/Button';
import { DependenciasDemanda } from './DependenciasDemanda';
import { SolicitarResposta } from './SolicitarResposta';
import { TratamentoDemanda } from './TratamentoDemanda';

export function DetalheDemandaJuridica({ dados, recarregar }: { dados: DemandaJuridica; recarregar: () => void }) {
  const { pedido, setPedido, ocupado, retorno, executar } = useTratamentoJuridico(dados, recarregar);
  useAtualizacaoConversa(pedido, consultarDemandaJuridica, setPedido, true);
  const tratamento = useFocoFragmento<HTMLDivElement>('tratamento');
  const emAberto = statusFila.some((status) => status === pedido.status);
  const movimentos: MovimentoPedido[] = pedido.dependencias.flatMap((dependencia) => {
    const eventos: MovimentoPedido[] = [{
      chave: `dependencia-${dependencia.id}`, data: dependencia.registradaEm,
      titulo: `Dependência registrada · ${dependencia.area}`, texto: dependencia.pendencia,
    }];
    if (dependencia.resolvidaEm) eventos.push({
      chave: `retorno-${dependencia.id}`, data: dependencia.resolvidaEm,
      titulo: `Retorno registrado · ${dependencia.area}`, texto: dependencia.resposta,
    });
    return eventos;
  });

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <span className="font-mono text-sm font-semibold text-accent">Chamado #{pedido.id}</span>
        <StatusPedido status={pedido.status} />
      </div>
      <PageHeader
        title={pedido.tipoDemandaNome}
        actions={emAberto && (
          <>
            <Button variant="secondary" disabled={ocupado} onClick={recarregar}>
              <RefreshCw size={17} aria-hidden="true" />
              Atualizar chamado
            </Button>
            {pedido.status === 'RECEBIDA' && (
              <Button disabled={ocupado} onClick={() => void executar(async () => {
                setPedido(await iniciarAnaliseJuridica(pedido.id));
              }, 'Análise iniciada.')}>
                <Play size={17} aria-hidden="true" />
                {ocupado ? 'Aguarde…' : 'Iniciar análise'}
              </Button>
            )}
          </>
        )}
      />
      {retorno && (
        <p role={retorno.erro ? 'alert' : 'status'} className={`mb-5 rounded-lg border bg-white p-3 text-sm ${retorno.erro ? 'border-danger/30 text-danger' : 'border-outline text-primary'}`}>
          {retorno.mensagem}
        </p>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(17rem,5fr)]">
        <div className="grid min-w-0 gap-5">
          <DadosPedido pedido={pedido} titulo="Dados do pedido">
            <div>
              <dt className="font-semibold text-primary">Solicitante</dt>
              <dd>{pedido.solicitanteNome}</dd>
            </div>
            <div>
              <dt className="font-semibold text-primary">Escopo solicitante</dt>
              <dd>{pedido.escopoNome}</dd>
            </div>
          </DadosPedido>
          <SecaoPedido titulo="Checklist respondido"><ChecklistRespondido respostas={pedido.respostasChecklist} /></SecaoPedido>
          <SecaoPedido titulo="Anexos">
            {pedido.anexos.length ? <AnexosPedido pedidoId={pedido.id} anexos={pedido.anexos} baixarAnexo={baixarAnexoJuridico} />
              : <p className="text-sm text-on-surface-muted">Nenhum arquivo enviado na abertura.</p>}
          </SecaoPedido>
          <DependenciasDemanda dependencias={pedido.dependencias} />
          <HistoricoPedido pedido={pedido} movimentosAdicionais={movimentos} baixarAnexo={baixarAnexoJuridico} />
        </div>
        <aside aria-label="Andamento e tratamento jurídico" className="space-y-4 lg:col-start-2 lg:row-start-1">
          <ConversaPedido pedido={pedido} baixarAnexo={baixarAnexoJuridico}>
            {(pedido.conversaAberta || pedido.status === 'EM_ANALISE') && (
              <SolicitarResposta key={pedido.id} id={pedido.id} conversaAberta={pedido.conversaAberta} ocupado={ocupado} executar={executar} onAtualizar={setPedido} />
            )}
            {pedido.status === 'AGUARDANDO_SOLICITANTE' && (
              <p className="text-sm text-on-surface-muted">Aguardando resposta do solicitante.</p>
            )}
            {pedido.conversaAberta && (
              <Button variant="secondary" disabled={ocupado} onClick={() => void executar(async () => {
                setPedido(await encerrarConversa(pedido.id));
              }, 'Conversa encerrada.')}>
                Encerrar conversa
              </Button>
            )}
          </ConversaPedido>
          {emAberto && (
            <div id="tratamento" ref={tratamento} tabIndex={-1} className="scroll-mt-4">
              <TratamentoDemanda pedido={pedido} ocupado={ocupado} executar={executar} onAtualizar={setPedido} />
            </div>
          )}
          {pedido.atendimento && (
            <SecaoPedido titulo="Resposta final">
              <p className="text-sm whitespace-pre-wrap wrap-break-word">{pedido.atendimento.respostaFinal}</p>
            </SecaoPedido>
          )}
        </aside>
      </div>
    </>
  );
}
