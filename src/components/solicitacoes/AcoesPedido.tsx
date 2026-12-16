import { isAxiosError } from 'axios';
import { CircleX, Send } from 'lucide-react';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { cancelarPedido, consultarMeuPedido, enviarComplementoPedido } from '../../services/solicitacoes';
import type { SolicitacaoDetalhe } from '../../types/solicitacoes';
import { FormField } from '../forms/FormField';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Controls';
import { AnexosDemanda } from './AnexosDemanda';
import { SecaoPedido } from './SecaoPedido';

interface AcoesPedidoProps {
  pedido: SolicitacaoDetalhe;
  onAtualizar: (pedido: SolicitacaoDetalhe) => void;
  onRecarregar: () => void;
}

function mensagemFalha(erro: unknown) {
  if (isAxiosError<{ message?: unknown }>(erro)) {
    const resposta = erro.response;
    if (!resposta || resposta.status >= 500) return 'Não foi possível confirmar a operação. Consulte o histórico antes de tentar novamente.';
    if (resposta.status === 413) return 'Cada anexo pode ter até 5 MiB.';
    if ([400, 409, 415].includes(resposta.status) && typeof resposta.data?.message === 'string') return resposta.data.message;
  }
  return 'Não foi possível atualizar o pedido. Tente novamente.';
}

export function AcoesPedido({ pedido, onAtualizar, onRecarregar }: AcoesPedidoProps) {
  const [texto, setTexto] = useState('');
  const [anexos, setAnexos] = useState<readonly File[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const [retorno, setRetorno] = useState<{ erro: boolean; mensagem: string }>();
  const emAndamento = useRef(false);
  const confirmacao = useRef<HTMLDialogElement>(null);
  const pedidoAberto = pedido.status !== 'CONCLUIDA' && pedido.status !== 'CANCELADA_PELO_SOLICITANTE';
  const podeComplementar = pedido.status === 'AGUARDANDO_SOLICITANTE';

  async function atualizar(tipo: 'complemento' | 'cancelamento') {
    if (emAndamento.current) return;
    emAndamento.current = true;
    setOcupado(true);
    setRetorno(undefined);
    try {
      const atualizado = tipo === 'complemento'
        ? await enviarComplementoPedido(pedido.id, texto, anexos)
        : await cancelarPedido(pedido.id);
      setTexto('');
      setAnexos([]);
      onAtualizar(atualizado);
      setRetorno({ erro: false, mensagem: tipo === 'complemento' ? 'Complemento enviado ao Jurídico.' : 'Pedido cancelado.' });
    } catch (erro) {
      const status = isAxiosError(erro) ? erro.response?.status : undefined;
      if (status === 403 || status === 404) {
        onRecarregar();
        return;
      }
      setRetorno({ erro: true, mensagem: mensagemFalha(erro) });
      if (status === 409 || status === undefined || status >= 500) {
        try {
          onAtualizar(await consultarMeuPedido(pedido.id, AbortSignal.timeout(15_000)));
        } catch (falhaConsulta) {
          if (isAxiosError(falhaConsulta) && [403, 404].includes(falhaConsulta.response?.status ?? 0)) onRecarregar();
        }
      }
    } finally {
      emAndamento.current = false;
      setOcupado(false);
    }
  }

  function complementar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!texto.trim() && anexos.length === 0) {
      setRetorno({ erro: true, mensagem: 'Escreva uma mensagem ou selecione pelo menos um arquivo.' });
      return;
    }
    void atualizar('complemento');
  }

  return (
    <>
      {pedido.pendencia && podeComplementar && (
        <SecaoPedido titulo="Pendência do Jurídico">
          <p className="rounded-md bg-surface-subtle p-3 text-sm whitespace-pre-wrap wrap-break-word">{pedido.pendencia}</p>
        </SecaoPedido>
      )}
      {podeComplementar && (
        <SecaoPedido titulo="Enviar complemento">
          <p className="text-sm text-on-surface-muted">Responda à pendência com uma mensagem, arquivos ou ambos.</p>
          <form onSubmit={complementar} aria-busy={ocupado}>
            <fieldset disabled={ocupado} className="grid min-w-0 gap-4">
              <FormField label="Mensagem de resposta">
                {(props) => <Textarea {...props} value={texto} maxLength={4000} onChange={(event) => setTexto(event.target.value)} />}
              </FormField>
              <AnexosDemanda titulo="Anexos do complemento" arquivos={anexos} obrigatorio={false} bloqueado={ocupado} onArquivos={setAnexos} />
              <Button type="submit">
                <Send size={17} aria-hidden="true" />
                {ocupado ? 'Aguarde…' : 'Enviar complemento'}
              </Button>
            </fieldset>
          </form>
        </SecaoPedido>
      )}
      {pedido.atendimento && (
        <SecaoPedido titulo="Resposta do Jurídico">
          <p className="text-sm whitespace-pre-wrap wrap-break-word">{pedido.atendimento.respostaFinal}</p>
        </SecaoPedido>
      )}
      {pedidoAberto && (
        <>
          <Button variant="secondary" className="w-full text-danger" disabled={ocupado} onClick={() => confirmacao.current?.showModal()}>
            <CircleX size={17} aria-hidden="true" />
            Cancelar pedido
          </Button>
          <dialog
            ref={confirmacao}
            aria-labelledby="titulo-confirmacao-cancelamento"
            aria-describedby="descricao-confirmacao-cancelamento"
            className="m-auto w-[calc(100%-2rem)] max-w-md space-y-4 rounded-xl border border-outline bg-white p-6 shadow-xl backdrop:bg-primary/50"
          >
            <h2 id="titulo-confirmacao-cancelamento" className="font-heading text-lg">Cancelar pedido #{pedido.id}?</h2>
            <p id="descricao-confirmacao-cancelamento" className="text-sm text-on-surface-muted">
              O Jurídico deixará de atender este pedido. Você poderá consultar os dados e anexos em Meus pedidos.
            </p>
            <form method="dialog" className="flex flex-wrap justify-end gap-2">
              <Button type="submit" variant="secondary" autoFocus>Manter pedido</Button>
              <Button variant="danger" onClick={() => {
                confirmacao.current?.close();
                void atualizar('cancelamento');
              }}>Confirmar cancelamento</Button>
            </form>
          </dialog>
        </>
      )}
      {retorno && (
        <p role={retorno.erro ? 'alert' : 'status'} className={`rounded-md border bg-white p-3 text-sm ${retorno.erro ? 'border-danger/30 text-danger' : 'border-outline text-primary'}`}>
          {retorno.mensagem}
        </p>
      )}
    </>
  );
}
