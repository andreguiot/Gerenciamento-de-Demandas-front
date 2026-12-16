import { isAxiosError } from 'axios';
import { ArrowLeft } from 'lucide-react';
import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { DetalheDemandaJuridica } from '../../components/juridico/DetalheDemandaJuridica';
import { Button } from '../../components/ui/Button';
import { paineis } from '../../data/papeis';
import { useConsulta } from '../../hooks/useConsulta';
import { consultarDemandaJuridica } from '../../services/demandaJuridica';

export function DetalheDemandaJuridicaPage() {
  const { id = '' } = useParams();
  const carregar = useCallback((signal: AbortSignal) => consultarDemandaJuridica(id, signal), [id]);
  const { resultado, recarregar } = useConsulta(carregar);
  const status = resultado.status === 'error' && isAxiosError(resultado.error) ? resultado.error.response?.status : undefined;
  const indisponivel = status === 400 || status === 403 || status === 404;

  return (
    <div className="mx-auto max-w-[1200px]">
      <Link to={paineis.ATENDENTE_JURIDICO.caminho} className="mb-3 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm text-on-surface-muted hover:text-primary">
        <ArrowLeft size={17} aria-hidden="true" />
        Voltar para a Fila do Jurídico
      </Link>
      {resultado.status !== 'ready' && <PageHeader title="Detalhe da demanda" />}
      {resultado.status === 'loading' && <p role="status" className="text-on-surface-muted">Carregando a demanda…</p>}
      {resultado.status === 'error' && (
        <div className="max-w-xl space-y-3 rounded-xl border border-outline bg-white p-5">
          <p role="alert">{indisponivel ? 'Esta demanda não está disponível para sua conta.' : 'Não foi possível consultar a demanda.'}</p>
          {!indisponivel && <Button variant="secondary" onClick={recarregar}>Tentar novamente</Button>}
        </div>
      )}
      {resultado.status === 'ready' && <DetalheDemandaJuridica key={id} dados={resultado.data} recarregar={recarregar} />}
    </div>
  );
}
