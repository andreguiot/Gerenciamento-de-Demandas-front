import { isAxiosError } from 'axios';
import { useState } from 'react';
import type { DataTableState } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { FiltrosFilaJuridico } from '../../components/juridico/FiltrosFilaJuridico';
import { IndicadoresFilaJuridico } from '../../components/juridico/IndicadoresFilaJuridico';
import { TabelaFilaJuridico } from '../../components/juridico/TabelaFilaJuridico';
import { Button } from '../../components/ui/Button';
import { filtrarFila } from '../../data/filaJuridico';
import { paineis } from '../../data/papeis';
import { useConsulta } from '../../hooks/useConsulta';
import { listarDemandasConcluidas, listarFilaJuridico } from '../../services/filaJuridico';
import type { FiltrosFilaJuridico as ValoresDosFiltros, ItemFilaJuridico } from '../../types/filaJuridico';

export function FilaJuridicoPage({ concluidas = false }: { concluidas?: boolean }) {
  const [filtros, setFiltros] = useState<ValoresDosFiltros>({ busca: '', prioridade: '', status: '', escopoId: '' });
  const { resultado, recarregar } = useConsulta(concluidas ? listarDemandasConcluidas : listarFilaJuridico);
  const itens = resultado.status === 'ready' ? resultado.data.filter(({ status }) => concluidas || status === 'EM_ANALISE') : [];
  const escopos = Array.from(new Map(itens.map(({ escopoId, escopoNome }) => [escopoId, escopoNome])))
    .map(([id, nome]) => ({ id, nome }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  const { titulo } = paineis.ATENDENTE_JURIDICO;
  let estadoTabela: DataTableState<ItemFilaJuridico> = { status: 'loading' };

  if (resultado.status === 'ready') {
    estadoTabela = { status: 'ready', rows: filtrarFila(itens, filtros) };
  } else if (resultado.status === 'error') {
    const semPermissao = isAxiosError(resultado.error) && resultado.error.response?.status === 403;
    estadoTabela = {
      status: 'error',
      message: semPermissao ? 'Sua conta não tem acesso à fila do Jurídico.' : 'Não foi possível carregar a fila do Jurídico.',
      retry: !semPermissao && <Button variant="secondary" onClick={recarregar}>Tentar novamente</Button>,
    };
  }

  return (
    <>
      <PageHeader title={concluidas ? "Demandas concluídas" : titulo} description={concluidas ? undefined : "Acompanhe a ordem de atendimento das demandas em análise."} />
      <div className="space-y-5">
        {!concluidas && resultado.status === 'ready' && <IndicadoresFilaJuridico itens={itens} />}
        <TabelaFilaJuridico key={JSON.stringify(filtros)}
          state={estadoTabela}
          total={itens.length}
          concluidas={concluidas}
          toolbar={!concluidas && resultado.status === 'ready' && (
            <FiltrosFilaJuridico filtros={filtros} escopos={escopos} onFiltros={setFiltros} />
          )}
        />
      </div>
    </>
  );
}
