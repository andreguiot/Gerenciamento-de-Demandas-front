import { useState } from 'react';
import type { FormEvent } from 'react';
import type { ExecutarAcaoJuridica } from '../../hooks/useTratamentoJuridico';
import { concluirDemandaJuridica, registrarDependencia, resolverDependencia, solicitarComplemento } from '../../services/demandaJuridica';
import type { DemandaJuridica } from '../../types/demandaJuridica';
import { FormField } from '../forms/FormField';
import { SecaoPedido } from '../solicitacoes/SecaoPedido';
import { Button } from '../ui/Button';
import { Input, Select, Textarea } from '../ui/Controls';
import { PriorizacaoDemanda } from './PriorizacaoDemanda';

const acoes = {
  priorizar: 'Priorizar',
  complemento: 'Pedir complemento',
  dependencia: 'Registrar dependência',
  resolver: 'Registrar retorno',
  concluir: 'Concluir demanda',
} as const;

type Acao = keyof typeof acoes;
type AcaoAtendimento = Exclude<Acao, 'priorizar'>;

const acoesEmAnalise = ['complemento', 'dependencia', 'concluir'] as const;
const formularios = {
  complemento: { campo: 'Pendência para o solicitante', max: 2000, sucesso: 'Complemento solicitado.' },
  dependencia: { campo: 'Pendência com a outra área', max: 2000, sucesso: 'Dependência registrada.' },
  resolver: { campo: 'Resposta recebida', max: 2000, sucesso: 'Retorno registrado. A demanda voltou para análise.' },
  concluir: { campo: 'Resposta final ao solicitante', max: 4000, sucesso: 'Demanda concluída.' },
} as const;

interface TratamentoProps {
  pedido: DemandaJuridica;
  ocupado: boolean;
  executar: ExecutarAcaoJuridica;
  onAtualizar: (pedido: DemandaJuridica) => void;
}

function FormularioAtendimento({ acao, pedido, ocupado, executar, onAtualizar }: TratamentoProps & { acao: AcaoAtendimento }) {
  const [erro, setErro] = useState<string>();
  const configuracao = formularios[acao];
  const abertas = pedido.dependencias.filter(({ resolvidaEm }) => resolvidaEm === null);

  function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const valores = new FormData(event.currentTarget);
    const mensagem = String(valores.get('mensagem') ?? '').trim();
    const area = String(valores.get('area') ?? '').trim();
    const dependenciaId = String(valores.get('dependencia') ?? '');
    if (!mensagem || (acao === 'dependencia' && !area)) {
      setErro('Preencha os campos obrigatórios antes de enviar.');
      return;
    }
    setErro(undefined);
    void executar(async () => {
      const id = pedido.id;
      switch (acao) {
        case 'complemento': onAtualizar(await solicitarComplemento(id, mensagem)); break;
        case 'dependencia': onAtualizar(await registrarDependencia(id, area, mensagem)); break;
        case 'resolver': onAtualizar(await resolverDependencia(id, dependenciaId, mensagem)); break;
        case 'concluir': onAtualizar(await concluirDemandaJuridica(id, mensagem)); break;
      }
    }, configuracao.sucesso);
  }

  if (acao === 'resolver' && !abertas.length) return (
    <p role="status" className="text-sm text-on-surface-muted">Não há dependências abertas para registrar um retorno.</p>
  );

  return (
    <form onSubmit={enviar} onChange={() => erro && setErro(undefined)} aria-busy={ocupado}>
      <fieldset disabled={ocupado} className="grid min-w-0 gap-4">
        {acao === 'dependencia' && (
          <FormField label="Área responsável" required>
            {(props) => <Input {...props} name="area" maxLength={200} />}
          </FormField>
        )}
        {acao === 'resolver' && (
          <FormField label="Dependência em aberto" required>
            {(props) => (
              <Select {...props} name="dependencia" defaultValue={abertas.length === 1 ? abertas[0].id : ''}>
                <option value="" disabled>Selecione a dependência</option>
                {abertas.map(({ id, area }) => <option key={id} value={id}>{area} · #{id}</option>)}
              </Select>
            )}
          </FormField>
        )}
        <FormField label={configuracao.campo} required error={erro}>
          {(props) => <Textarea {...props} name="mensagem" maxLength={configuracao.max} />}
        </FormField>
        {acao === 'concluir' && <p className="text-sm text-on-surface-muted">A resposta ficará disponível ao solicitante e a demanda sairá da fila ativa.</p>}
        <Button type="submit">{ocupado ? 'Aguarde…' : acoes[acao]}</Button>
      </fieldset>
    </form>
  );
}

export function TratamentoDemanda(props: TratamentoProps) {
  const [acao, setAcao] = useState<Acao>('priorizar');
  const { pedido, ocupado, executar } = props;
  const disponiveis: Acao[] = ['priorizar'];
  if (pedido.status === 'EM_ANALISE') disponiveis.push(...acoesEmAnalise);
  if (pedido.status === 'AGUARDANDO_OUTRA_AREA') disponiveis.push('resolver');
  const ativa = disponiveis.includes(acao) ? acao : 'priorizar';

  return (
    <SecaoPedido titulo="Tratamento jurídico">
      {disponiveis.length > 1 && (
        <div role="group" aria-label="Ações de tratamento" className="flex flex-wrap gap-2">
          {disponiveis.map((item) => (
            <Button key={item} variant={ativa === item ? 'primary' : 'secondary'} aria-pressed={ativa === item} disabled={ocupado} onClick={() => setAcao(item)}>
              {acoes[item]}
            </Button>
          ))}
        </div>
      )}
      <div hidden={ativa !== 'priorizar'}>
        <PriorizacaoDemanda id={pedido.id} ocupado={ocupado} executar={executar} />
      </div>
      {ativa !== 'priorizar' && <FormularioAtendimento key={ativa} {...props} acao={ativa} />}
    </SecaoPedido>
  );
}
