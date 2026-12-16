import { useId } from 'react';
import type { PerguntaChecklist } from '../../types/tiposDemanda';

interface ChecklistDemandaProps {
  perguntas: readonly PerguntaChecklist[];
  erro?: { campo: string; mensagem: string };
}

function Pergunta({ pergunta, erro }: { pergunta: PerguntaChecklist; erro?: string }) {
  const id = useId();
  const { codigo, texto, obrigatoria, exigeConfirmacao } = pergunta;
  const requerida = obrigatoria || exigeConfirmacao;
  const instrucao = exigeConfirmacao ? 'Para enviar, responda “Sim”.' : !requerida ? 'Opcional' : undefined;
  const descricoes = [instrucao && `${id}-ajuda`, erro && `${id}-erro`].filter(Boolean).join(' ');

  return (
    <fieldset className="min-w-0" aria-describedby={descricoes || undefined}>
      <legend className="text-sm font-semibold text-on-surface">
        {texto}{requerida && <span aria-hidden="true" className="ml-1 text-danger">*</span>}
      </legend>
      {instrucao && <p id={`${id}-ajuda`} className="mt-1 text-sm text-on-surface-muted">{instrucao}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {[{ valor: 'sim', rotulo: 'Sim' }, { valor: 'nao', rotulo: 'Não' }].map(({ valor, rotulo }) => (
          <label key={valor} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-outline bg-white px-3 text-sm has-checked:border-primary has-checked:bg-surface-subtle">
            <input type="radio" name={codigo} value={valor} required={requerida} className="accent-primary" />
            {rotulo}
          </label>
        ))}
      </div>
      {erro && <p id={`${id}-erro`} className="mt-2 text-sm text-danger" role="alert">{erro}</p>}
    </fieldset>
  );
}

export function ChecklistDemanda({ perguntas, erro }: ChecklistDemandaProps) {
  return (
    <div className="space-y-4">
      <h2 className="font-heading text-lg text-primary">Checklist de confirmação</h2>
      {perguntas.length === 0 && <p className="text-sm text-on-surface-muted">Este tipo de demanda não tem perguntas de checklist.</p>}
      {perguntas.map((pergunta) => (
        <Pergunta key={pergunta.codigo} pergunta={pergunta} erro={erro?.campo === pergunta.codigo ? erro.mensagem : undefined} />
      ))}
    </div>
  );
}
