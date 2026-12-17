import type { FormEvent } from 'react';
import type { ExecutarAcaoJuridica } from '../../hooks/useTratamentoJuridico';
import { solicitarComplemento } from '../../services/demandaJuridica';
import type { DemandaJuridica } from '../../types/demandaJuridica';
import { FormField } from '../forms/FormField';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Controls';

export function SolicitarResposta({ id, ocupado, executar, onAtualizar }: {
  id: string;
  ocupado: boolean;
  executar: ExecutarAcaoJuridica;
  onAtualizar: (pedido: DemandaJuridica) => void;
}) {
  function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const mensagem = String(new FormData(event.currentTarget).get('mensagem') ?? '').trim();
    if (!mensagem) return;
    void executar(async () => onAtualizar(await solicitarComplemento(id, mensagem)), 'Solicitação enviada ao solicitante.');
  }

  return (
    <form onSubmit={enviar} aria-busy={ocupado}>
      <fieldset disabled={ocupado} className="grid min-w-0 gap-3">
        <FormField label="O que o solicitante precisa informar ou enviar?" required>
          {(props) => <Textarea {...props} name="mensagem" maxLength={2000} rows={3} />}
        </FormField>
        <Button type="submit">{ocupado ? 'Aguarde…' : 'Solicitar resposta'}</Button>
      </fieldset>
    </form>
  );
}
