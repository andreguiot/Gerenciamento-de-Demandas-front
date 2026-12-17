import { isAxiosError } from 'axios';
import { ArrowLeft, CircleCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { CatalogoDemandas } from '../../components/solicitacoes/CatalogoDemandas';
import { FormularioAbrirDemanda } from '../../components/solicitacoes/FormularioAbrirDemanda';
import { StatusPedido } from '../../components/solicitacoes/StatusPedido';
import { Button, LinkButton } from '../../components/ui/Button';
import { abrirDemanda, paineis } from '../../data/papeis';
import { useConsulta } from '../../hooks/useConsulta';
import { listarTiposDemanda } from '../../services/tiposDemanda';
import type { SolicitacaoDetalhe } from '../../types/solicitacoes';

export function AbrirDemandaPage() {
  const { resultado, recarregar } = useConsulta(listarTiposDemanda);
  const [tipoId, setTipoId] = useState<string>();
  const [enviando, setEnviando] = useState(false);
  const [pedido, setPedido] = useState<SolicitacaoDetalhe>();
  const confirmacaoRef = useRef<HTMLHeadingElement>(null);
  const caminhoPedidos = paineis.SOLICITANTE.caminho;
  const tipos = resultado.status === 'ready' ? resultado.data : [];
  const tipo = tipos.find(({ id, formulario }) => id === tipoId && formulario)
    ?? tipos.find(({ formulario }) => formulario);
  const semPermissao = resultado.status === 'error' && isAxiosError(resultado.error)
    && resultado.error.response?.status === 403;

  useEffect(() => {
    if (pedido) confirmacaoRef.current?.focus();
  }, [pedido]);

  return (
    <div className="mx-auto max-w-[1120px]">
      <Link to={caminhoPedidos} className="mb-3 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm text-on-surface-muted hover:text-primary">
        <ArrowLeft size={17} aria-hidden="true" />
        Voltar para Meus pedidos
      </Link>
      <PageHeader title={abrirDemanda.titulo} />
      {pedido ? (
        <section className="flex max-w-xl items-start gap-3 rounded-xl border border-outline bg-white p-5 sm:p-6" aria-labelledby="demanda-enviada">
          <CircleCheck size={24} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
          <div className="space-y-3">
            <h2 id="demanda-enviada" ref={confirmacaoRef} tabIndex={-1} className="font-heading text-xl text-primary">
              Demanda enviada ao Jurídico
            </h2>
            <p className="text-sm text-on-surface-muted">Pedido #{pedido.id} · {pedido.tipoDemandaNome}</p>
            <div><StatusPedido solicitante status={pedido.status} /></div>
            <LinkButton to={caminhoPedidos}>Acompanhar em Meus pedidos</LinkButton>
          </div>
        </section>
      ) : (
        <div className="space-y-6">
          {resultado.status === 'loading' && <p role="status" className="text-on-surface-muted">Carregando tipos de demanda…</p>}
          {resultado.status === 'error' && (
            <div className="max-w-xl space-y-3 rounded-xl border border-outline bg-white p-5">
              <p role="alert">{semPermissao ? 'Sua conta não tem acesso ao catálogo de demandas.' : 'Não foi possível carregar os tipos de demanda.'}</p>
              {!semPermissao && <Button variant="secondary" onClick={recarregar}>Tentar novamente</Button>}
            </div>
          )}
          {resultado.status === 'ready' && tipos.length === 0 && (
            <p className="rounded-xl border border-outline bg-white p-5">Nenhum tipo de demanda está disponível para o seu escopo.</p>
          )}
          {tipos.length > 0 && (
            <CatalogoDemandas tipos={tipos} selecionadoId={tipo?.id} bloqueado={enviando} onSelecionar={setTipoId} />
          )}
          {tipo?.formulario && (
            <FormularioAbrirDemanda
              key={tipo.id}
              tipo={tipo}
              formulario={tipo.formulario}
              enviando={enviando}
              onEnviando={setEnviando}
              onAberta={setPedido}
            />
          )}
        </div>
      )}
    </div>
  );
}
