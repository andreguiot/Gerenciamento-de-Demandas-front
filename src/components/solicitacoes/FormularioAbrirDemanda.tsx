import { isAxiosError } from 'axios';
import { Send } from 'lucide-react';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { paineis } from '../../data/papeis';
import { normalizarCampoDemanda } from '../../lib/formularioDemanda';
import { abrirSolicitacao } from '../../services/solicitacoes';
import type { SolicitacaoDetalhe } from '../../types/solicitacoes';
import type { FormularioTipoDemanda, TipoDemanda } from '../../types/tiposDemanda';
import { Button, LinkButton } from '../ui/Button';
import { AnexosDemanda, nomeAnexosDemanda } from './AnexosDemanda';
import { CamposDemanda, nomeDataLimite } from './CamposDemanda';
import { ChecklistDemanda } from './ChecklistDemanda';

interface FormularioAbrirDemandaProps {
  tipo: TipoDemanda;
  formulario: FormularioTipoDemanda;
  enviando: boolean;
  onEnviando: (enviando: boolean) => void;
  onAberta: (pedido: SolicitacaoDetalhe) => void;
}

function mensagemDeEnvio(erro: unknown) {
  if (!isAxiosError<{ message?: unknown }>(erro)) return 'Não foi possível enviar o chamado.';
  const resposta = erro.response;
  if (!resposta || (resposta.status >= 500 && resposta.status !== 503)) {
    return 'Não foi possível confirmar o envio. Confira Meus pedidos antes de tentar novamente.';
  }
  if (resposta.status === 413) return 'Cada anexo pode ter até 5 MiB.';
  if ([400, 403, 415, 503].includes(resposta.status) && typeof resposta.data?.message === 'string') {
    return resposta.data.message;
  }
  return 'Não foi possível enviar o chamado. Revise o formulário e tente novamente.';
}

export function FormularioAbrirDemanda({ tipo, formulario, enviando, onEnviando, onAberta }: FormularioAbrirDemandaProps) {
  const [arquivos, setArquivos] = useState<readonly File[]>([]);
  const [erro, setErro] = useState<{ campo: string; mensagem: string }>();
  const [erroEnvio, setErroEnvio] = useState<string>();
  const enviandoRef = useRef(false);

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (enviandoRef.current) return;
    const form = event.currentTarget;
    const entrada = new FormData(form);
    setErro(undefined);
    setErroEnvio(undefined);

    function rejeitar(campo: string, mensagem: string) {
      setErro({ campo, mensagem });
      const controle = form.elements.namedItem(campo);
      if (controle instanceof HTMLElement) controle.focus();
      else if (controle instanceof RadioNodeList && controle[0] instanceof HTMLElement) controle[0].focus();
    }

    const campos: [string, string][] = [];
    for (const campo of formulario.campos) {
      const valor = normalizarCampoDemanda(campo, String(entrada.get(campo.codigo) ?? ''));
      if (valor === undefined) return rejeitar(campo.codigo, `Informe um valor válido para ${campo.rotulo}.`);
      campos.push([campo.codigo, valor]);
    }
    const dadosFormulario = Object.fromEntries(campos);
    const { vigencia_inicio, vigencia_fim } = dadosFormulario;
    if (vigencia_inicio && vigencia_fim && vigencia_fim < vigencia_inicio) {
      return rejeitar('vigencia_fim', 'O fim da vigência deve ser igual ou posterior ao início.');
    }
    if (formulario.anexoObrigatorio && arquivos.length === 0) {
      return rejeitar(nomeAnexosDemanda, 'Anexe a minuta do contrato para enviar.');
    }

    const respostas: [string, boolean][] = [];
    for (const pergunta of tipo.checklist) {
      const resposta = entrada.get(pergunta.codigo);
      if (pergunta.exigeConfirmacao && resposta !== 'sim') {
        return rejeitar(pergunta.codigo, 'Confirme com “Sim” para poder enviar o chamado.');
      }
      if (resposta !== null) respostas.push([pergunta.codigo, resposta === 'sim']);
    }

    enviandoRef.current = true;
    onEnviando(true);
    try {
      const pedido = await abrirSolicitacao({
        tipoDemandaId: tipo.id,
        dadosFormulario,
        respostasChecklist: Object.fromEntries(respostas),
        dataLimite: String(entrada.get(nomeDataLimite) ?? '') || undefined,
        anexos: arquivos,
      });
      onAberta(pedido);
    } catch (falha) {
      setErroEnvio(mensagemDeEnvio(falha));
    } finally {
      enviandoRef.current = false;
      onEnviando(false);
    }
  }

  return (
    <form
      onSubmit={enviar}
      onChange={(event) => {
        const campo = event.target;
        if ((campo instanceof HTMLInputElement || campo instanceof HTMLTextAreaElement) && campo.name === erro?.campo) {
          setErro(undefined);
        }
      }}
      aria-busy={enviando}
    >
      <fieldset disabled={enviando} className="min-w-0">
        <legend className="sr-only">Formulário de abertura</legend>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(17rem,1fr)]">
          <section className="space-y-5 rounded-xl border border-outline bg-white p-4 sm:p-6" aria-labelledby="titulo-dados-demanda">
            <h2 id="titulo-dados-demanda" className="border-b border-outline pb-4 font-heading text-xl text-primary">
              {tipo.nome}
            </h2>
            <CamposDemanda formulario={formulario} erro={erro} />
            <AnexosDemanda
              arquivos={arquivos}
              obrigatorio={formulario.anexoObrigatorio}
              bloqueado={enviando}
              erroObrigatorio={erro?.campo === nomeAnexosDemanda ? erro.mensagem : undefined}
              onArquivos={(novos) => {
                setArquivos(novos);
                if (erro?.campo === nomeAnexosDemanda) setErro(undefined);
              }}
            />
          </section>
          <div className="space-y-5 rounded-xl border border-outline bg-surface-subtle p-4 sm:p-6">
            <ChecklistDemanda perguntas={tipo.checklist} erro={erro} />
            {erroEnvio && <p role="alert" className="rounded-md border border-danger/30 bg-white px-3 py-2 text-sm text-danger">{erroEnvio}</p>}
            <div className="grid gap-2 border-t border-outline pt-4">
              <Button type="submit">
                <Send size={17} aria-hidden="true" />
                {enviando ? 'Enviando…' : 'Enviar ao Jurídico'}
              </Button>
              {!enviando && <LinkButton to={paineis.SOLICITANTE.caminho} variant="secondary">Cancelar</LinkButton>}
            </div>
          </div>
        </div>
      </fieldset>
    </form>
  );
}
