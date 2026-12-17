import { isAxiosError } from 'axios';
import { ArrowLeft } from 'lucide-react';
import { useCallback } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { DetalhePedido } from '../../components/solicitacoes/DetalhePedido';
import { Button } from '../../components/ui/Button';
import { paineis } from '../../data/papeis';
import { useConsulta } from '../../hooks/useConsulta';
import { consultarMeuPedido } from '../../services/solicitacoes';

export function DetalhePedidoPage() {
  const { id = '' } = useParams();
  const { key } = useLocation();
  const carregar = useCallback((signal: AbortSignal) => consultarMeuPedido(id, signal), [id]);
  const { resultado, recarregar } = useConsulta(carregar, key);
  const statusErro = resultado.status === 'error' && isAxiosError(resultado.error) ? resultado.error.response?.status : undefined;
  const indisponivel = statusErro === 400 || statusErro === 403 || statusErro === 404;

  return (
    <div className="mx-auto max-w-[1120px]">
      <Link to={paineis.SOLICITANTE.caminho} className="mb-3 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm text-on-surface-muted hover:text-primary">
        <ArrowLeft size={17} aria-hidden="true" />
        Voltar para Meus pedidos
      </Link>
      {resultado.status !== 'ready' && <PageHeader title="Detalhe do pedido" />}
      {resultado.status === 'loading' && <p role="status" className="text-on-surface-muted">Carregando detalhes…</p>}
      {resultado.status === 'error' && (
        <div className="max-w-xl space-y-3 rounded-xl border border-outline bg-white p-5">
          <p role="alert">{indisponivel ? 'Este pedido não está disponível para a sua conta.' : 'Não foi possível carregar o pedido.'}</p>
          {!indisponivel && <Button variant="secondary" onClick={recarregar}>Tentar novamente</Button>}
        </div>
      )}
      {resultado.status === 'ready' && <DetalhePedido key={id} dadosIniciais={resultado.data} onRecarregar={recarregar} />}
    </div>
  );
}
