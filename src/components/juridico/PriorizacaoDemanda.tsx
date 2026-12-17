import type { FormEvent } from 'react';
import { useConsulta } from '../../hooks/useConsulta';
import type { ExecutarAcaoJuridica } from '../../hooks/useTratamentoJuridico';
import { formatarDataHora } from '../../lib/datas';
import { ajustarFila, listarFilaJuridico } from '../../services/filaJuridico';
import { FormField } from '../forms/FormField';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Controls';
import { PrazoFila } from './PrazoFila';

interface PriorizacaoProps {
  id: string;
  ocupado: boolean;
  executar: ExecutarAcaoJuridica;
}

export function PriorizacaoDemanda({ id, ocupado, executar }: PriorizacaoProps) {
  const { resultado, recarregar } = useConsulta(listarFilaJuridico);
  if (resultado.status === 'loading') return <p role="status">Consultando a posição na fila…</p>;
  if (resultado.status === 'error') return (
    <div className="space-y-3">
      <p role="alert">Não foi possível consultar a posição na fila.</p>
      <Button variant="secondary" disabled={ocupado} onClick={recarregar}>Tentar novamente</Button>
    </div>
  );

  const item = resultado.data.find((pedido) => pedido.id === id);
  if (!item) return <p role="status">O chamado já saiu da fila ativa.</p>;
  const ajuste = item.ajusteFila;
  const antecipado = ajuste?.antecipado ?? false;

  function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const motivo = String(new FormData(event.currentTarget).get('motivo') ?? '').trim();
    if (!motivo) return;
    void executar(async () => {
      await ajustarFila(id, !antecipado, motivo);
      recarregar();
    }, 'Ajuste registrado na fila.');
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-lg border border-outline bg-surface-subtle p-3 text-sm">
        <p>Posição {item.posicaoFila} · {antecipado ? 'Antecipado pelo Jurídico' : 'Ordem automática'}</p>
        <PrazoFila item={item} />
        {ajuste && (
          <div>
            <p className="whitespace-pre-wrap wrap-break-word">{ajuste.motivo}</p>
            <p className="text-xs text-on-surface-muted">{ajuste.autor} · {formatarDataHora(ajuste.registradoEm)}</p>
          </div>
        )}
      </div>
      <form onSubmit={enviar} aria-busy={ocupado}>
        <fieldset disabled={ocupado} className="grid gap-3">
          <FormField label="Motivo do ajuste" required>
            {(props) => <Textarea {...props} name="motivo" rows={3} maxLength={2000} />}
          </FormField>
          <Button type="submit">{antecipado ? 'Restaurar ordem automática' : 'Antecipar na fila'}</Button>
        </fieldset>
      </form>
    </div>
  );
}
