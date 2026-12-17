import type { FormEvent } from 'react';
import type { ExecutarAcaoJuridica } from '../../hooks/useTratamentoJuridico';
import { enviarMensagemJuridica, solicitarComplemento } from '../../services/demandaJuridica';
import type { DemandaJuridica } from '../../types/demandaJuridica';
import { FormField } from '../forms/FormField';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Controls';

export function SolicitarResposta({ id, ocupado, executar, onAtualizar, conversaAberta }: {
  id: string;
  ocupado: boolean;
  executar: ExecutarAcaoJuridica;
  onAtualizar: (pedido: DemandaJuridica) => void;
  conversaAberta: boolean;
}) {
  function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const mensagem = String(new FormData(event.currentTarget).get('mensagem') ?? '').trim();
    if (!mensagem) return;
    const formulario = event.currentTarget;
    void executar(async () => {
      const atualizado = conversaAberta ? await enviarMensagemJuridica(id, mensagem) : await solicitarComplemento(id, mensagem);
      onAtualizar(atualizado);
      formulario.reset();
    }, 'Mensagem enviada ao solicitante.');
  }

  return (
    <form onSubmit={enviar} aria-busy={ocupado}>
      <fieldset disabled={ocupado} className="grid min-w-0 gap-3">
        <FormField label="Mensagem ao solicitante" required>
          {(props) => <Textarea {...props} name="mensagem" maxLength={2000} rows={3} />}
        </FormField>
        <Button type="submit">{ocupado ? 'Aguarde…' : conversaAberta ? 'Enviar mensagem' : 'Iniciar conversa'}</Button>
      </fieldset>
    </form>
  );
}
