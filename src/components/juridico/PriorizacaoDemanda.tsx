import { useState } from 'react';
import type { FormEvent } from 'react';
import { opcoesPrioridade, prioridadeFila } from '../../data/filaJuridico';
import { useConsulta } from '../../hooks/useConsulta';
import type { ExecutarAcaoJuridica } from '../../hooks/useTratamentoJuridico';
import { formatarDataHora } from '../../lib/datas';
import { registrarPriorizacao } from '../../services/demandaJuridica';
import { listarFilaJuridico } from '../../services/filaJuridico';
import type { ItemFilaJuridico } from '../../types/filaJuridico';
import { FormField } from '../forms/FormField';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Input, Select, Textarea } from '../ui/Controls';

interface PriorizacaoProps {
  id: string;
  ocupado: boolean;
  executar: ExecutarAcaoJuridica;
}

type PrioridadeAtual = Pick<ItemFilaJuridico, 'prioridade' | 'ordemNoNivel' | 'esforcoEstimadoHoras' | 'justificativa' | 'priorizadaEm'>;

function FormularioPriorizacao({ id, ocupado, executar, inicial }: PriorizacaoProps & { inicial?: PrioridadeAtual }) {
  const [atual, setAtual] = useState(inicial);
  const [erro, setErro] = useState<string>();
  const [incluirJustificativa, setIncluirJustificativa] = useState(false);

  function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const valores = new FormData(form);
    const prioridade = opcoesPrioridade.find((nivel) => nivel === valores.get('prioridade'));
    const ordemNoNivel = Number(valores.get('ordem'));
    const esforcoEstimadoHoras = Number(valores.get('esforco'));
    const justificativa = String(valores.get('justificativa') ?? '').trim();
    if (!prioridade || (incluirJustificativa && !justificativa)) {
      setErro('Escolha a prioridade e preencha a justificativa selecionada.');
      return;
    }
    setErro(undefined);
    void executar(async () => {
      const decisao = await registrarPriorizacao(id, { prioridade, ordemNoNivel, esforcoEstimadoHoras, justificativa: justificativa || undefined });
      const campo = form.elements.namedItem('justificativa');
      if (campo instanceof HTMLTextAreaElement) campo.value = '';
      setAtual({ ...decisao, justificativa: decisao.justificativa ?? null, priorizadaEm: decisao.registradaEm });
    }, 'Priorização registrada na fila.');
  }

  const prioridade = atual?.prioridade ? prioridadeFila[atual.prioridade] : undefined;

  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-lg border border-outline bg-surface-subtle p-3 text-sm">
        {prioridade && atual ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={prioridade.tom}>{prioridade.rotulo}</Badge>
              <span>Posição {atual.ordemNoNivel} no nível · {atual.esforcoEstimadoHoras?.toLocaleString('pt-BR')} h</span>
            </div>
            {atual.justificativa && <p className="whitespace-pre-wrap wrap-break-word">{atual.justificativa}</p>}
            {atual.priorizadaEm && <time dateTime={atual.priorizadaEm} className="text-xs text-on-surface-muted">{formatarDataHora(atual.priorizadaEm)}</time>}
          </>
        ) : <Badge tone="warning">Aguardando priorização</Badge>}
      </div>
      <form onSubmit={enviar} aria-busy={ocupado}>
        <fieldset disabled={ocupado} className="grid min-w-0 gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField label="Nível de prioridade" required>
              {(props) => (
                <Select {...props} name="prioridade" defaultValue={atual?.prioridade ?? ''}>
                  <option value="" disabled>Selecione</option>
                  {opcoesPrioridade.map((nivel) => <option key={nivel} value={nivel}>{prioridadeFila[nivel].rotulo}</option>)}
                </Select>
              )}
            </FormField>
            <FormField label="Posição no nível" required>
              {(props) => <Input {...props} name="ordem" type="number" min={1} max={2147483647} step={1} defaultValue={atual?.ordemNoNivel ?? ''} />}
            </FormField>
          </div>
          <FormField label="Esforço estimado em horas" required>
            {(props) => <Input {...props} name="esforco" type="number" min={0.01} max={99999999.99} step={0.01} defaultValue={atual?.esforcoEstimadoHoras ?? ''} />}
          </FormField>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={incluirJustificativa} onChange={(event) => setIncluirJustificativa(event.target.checked)} />
            Adicionar justificativa
          </label>
          {incluirJustificativa && (
            <FormField label="Justificativa" required error={erro}>
              {(props) => <Textarea {...props} name="justificativa" rows={3} maxLength={2000} onChange={() => setErro(undefined)} />}
            </FormField>
          )}
          <Button type="submit">{ocupado ? 'Aguarde…' : prioridade ? 'Salvar ajuste' : 'Registrar priorização'}</Button>
        </fieldset>
      </form>
    </div>
  );
}

export function PriorizacaoDemanda(props: PriorizacaoProps) {
  const { resultado, recarregar } = useConsulta(listarFilaJuridico);
  if (resultado.status === 'loading') return <p role="status" className="text-sm text-on-surface-muted">Consultando a prioridade vigente…</p>;
  if (resultado.status === 'error') return (
    <div className="space-y-3">
      <p role="alert" className="text-sm text-danger">Não foi possível consultar a prioridade vigente.</p>
      <Button variant="secondary" disabled={props.ocupado} onClick={recarregar}>Tentar novamente</Button>
    </div>
  );
  const item = resultado.data.find(({ id }) => id === props.id);
  if (!item) return <p role="status" className="text-sm text-on-surface-muted">A demanda já saiu da fila ativa.</p>;
  return <FormularioPriorizacao {...props} inicial={item} />;
}
