import { isAxiosError } from 'axios';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { DataTableState } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { FiltrosMeusPedidos } from '../../components/solicitacoes/FiltrosMeusPedidos';
import type { FiltroStatusPedido } from '../../components/solicitacoes/FiltrosMeusPedidos';
import { TabelaMeusPedidos } from '../../components/solicitacoes/TabelaMeusPedidos';
import { KanbanMeusPedidos } from '../../components/solicitacoes/KanbanMeusPedidos';
import { Button, LinkButton } from '../../components/ui/Button';
import { abrirDemanda, paineis } from '../../data/papeis';
import { aguardaResposta } from '../../data/statusSolicitacao';
import { useConsulta } from '../../hooks/useConsulta';
import { textoDeBusca } from '../../lib/busca';
import { listarMeusPedidos } from '../../services/solicitacoes';
import type { SolicitacaoResumo } from '../../types/solicitacoes';

export function MeusPedidosPage() {
  const { resultado, recarregar } = useConsulta(listarMeusPedidos);
  const [busca, setBusca] = useState('');
  const [visualizacao, setVisualizacao] = useState<'tabela' | 'kanban'>('tabela');
  const [filtro, setFiltro] = useState<FiltroStatusPedido>('');
  const [tipoSelecionado, setTipoSelecionado] = useState('');
  const termo = textoDeBusca(busca.trim().replace(/^#\s*/, ''));
  const pedidos = resultado.status === 'ready' ? resultado.data : [];
  const tipos = Array.from(new Map(pedidos.map(({ tipoDemandaId, tipoDemandaNome }) => [tipoDemandaId, tipoDemandaNome])))
    .map(([id, nome]) => ({ id, nome }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  const filtrados = pedidos.filter(({ id, tipoDemandaId, tipoDemandaNome, status }) => (
    (!filtro || (filtro === 'AGUARDANDO_SOLICITANTE' ? aguardaResposta(status) : status === filtro))
    && (!tipoSelecionado || tipoDemandaId === tipoSelecionado)
    && (id.includes(termo) || textoDeBusca(tipoDemandaNome).includes(termo))
  ));
  const semPermissao = resultado.status === 'error' && isAxiosError(resultado.error)
    && resultado.error.response?.status === 403;

  let estadoTabela: DataTableState<SolicitacaoResumo> = { status: 'loading' };
  if (resultado.status === 'ready') {
    estadoTabela = { status: 'ready', rows: filtrados };
  } else if (resultado.status === 'error') {
    estadoTabela = {
      status: 'error',
      message: semPermissao
        ? 'Sua conta não tem acesso à lista de pedidos.'
        : 'Não foi possível carregar seus pedidos.',
      retry: !semPermissao && <Button variant="secondary" onClick={recarregar}>Tentar novamente</Button>,
    };
  }

  return (
    <>
      <PageHeader
        title={paineis.SOLICITANTE.titulo}
        description={paineis.SOLICITANTE.descricao}
        actions={(
          <LinkButton to={abrirDemanda.caminho}>
            <Plus size={18} aria-hidden="true" />
            {abrirDemanda.titulo}
          </LinkButton>
        )}
      />
      <div className="mb-4 flex gap-2" role="group" aria-label="Visualização dos pedidos">
        <Button variant={visualizacao === 'tabela' ? 'primary' : 'secondary'} aria-pressed={visualizacao === 'tabela'} onClick={() => setVisualizacao('tabela')}>Tabela</Button>
        <Button variant={visualizacao === 'kanban' ? 'primary' : 'secondary'} aria-pressed={visualizacao === 'kanban'} onClick={() => setVisualizacao('kanban')}>Kanban</Button>
      </div>
      {visualizacao === 'tabela' && (
        <div className="mb-4">
          <FiltrosMeusPedidos
            busca={busca}
            filtro={filtro}
            tipoSelecionado={tipoSelecionado}
            tipos={tipos}
            pendentes={resultado.status === 'ready'
              ? pedidos.filter(({ status }) => status === 'AGUARDANDO_SOLICITANTE').length
              : null}
            onBusca={setBusca}
            onFiltro={setFiltro}
            onTipo={setTipoSelecionado}
          />
        </div>
      )}
      {visualizacao === 'kanban' && resultado.status === 'ready' ? (
        <KanbanMeusPedidos pedidos={pedidos} />
      ) : <TabelaMeusPedidos key={JSON.stringify([busca, filtro, tipoSelecionado])}
        state={estadoTabela}
        total={pedidos.length}
        emptyMessage={pedidos.length === 0
          ? 'Você ainda não abriu nenhum pedido.'
          : 'Nenhum pedido corresponde aos filtros selecionados.'}
      />}
    </>
  );
}
