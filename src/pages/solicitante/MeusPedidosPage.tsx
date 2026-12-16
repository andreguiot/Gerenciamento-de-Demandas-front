import { isAxiosError } from 'axios';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { DataTableState } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { FiltrosMeusPedidos } from '../../components/solicitacoes/FiltrosMeusPedidos';
import type { FiltroStatusPedido } from '../../components/solicitacoes/FiltrosMeusPedidos';
import { ResumoPedidoDialog } from '../../components/solicitacoes/ResumoPedidoDialog';
import { TabelaMeusPedidos } from '../../components/solicitacoes/TabelaMeusPedidos';
import { Button, LinkButton } from '../../components/ui/Button';
import { abrirDemanda, paineis } from '../../data/papeis';
import { useConsulta } from '../../hooks/useConsulta';
import { listarMeusPedidos } from '../../services/solicitacoes';
import type { SolicitacaoResumo } from '../../types/solicitacoes';

function textoDeBusca(texto: string) {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR');
}

export function MeusPedidosPage() {
  const { resultado, recarregar } = useConsulta(listarMeusPedidos);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<FiltroStatusPedido>('');
  const [tipoSelecionado, setTipoSelecionado] = useState('');
  const [pedidoSelecionado, setPedidoSelecionado] = useState<SolicitacaoResumo | null>(null);
  const termo = textoDeBusca(busca.trim().replace(/^#\s*/, ''));
  const pedidos = resultado.status === 'ready' ? resultado.data : [];
  const tipos = Array.from(new Map(pedidos.map(({ tipoDemandaId, tipoDemandaNome }) => [tipoDemandaId, tipoDemandaNome])))
    .map(([id, nome]) => ({ id, nome }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  const filtrados = pedidos.filter(({ id, tipoDemandaId, tipoDemandaNome, status }) => (
    (!filtro || status === filtro)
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
      <div className="mb-5">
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
      <TabelaMeusPedidos
        state={estadoTabela}
        total={pedidos.length}
        emptyMessage={pedidos.length === 0
          ? 'Você ainda não abriu nenhum pedido.'
          : 'Nenhum pedido corresponde aos filtros selecionados.'}
        onVerPedido={setPedidoSelecionado}
      />
      {pedidoSelecionado && (
        <ResumoPedidoDialog
          key={pedidoSelecionado.id}
          pedido={pedidoSelecionado}
          onClose={() => setPedidoSelecionado(null)}
        />
      )}
    </>
  );
}
