import type { FormularioTipoDemanda } from '../../types/tiposDemanda';
import { FormField } from '../forms/FormField';
import { Input, Textarea } from '../ui/Controls';

export const nomeDataLimite = 'dataLimite';

interface CamposDemandaProps {
  formulario: FormularioTipoDemanda;
  erro?: { campo: string; mensagem: string };
}

const sugestoesDeEntrada = {
  texto: undefined,
  cnpj: '00.000.000/0001-00',
  valor: 'Ex.: 1.250,00',
  data: undefined,
};

export function CamposDemanda({ formulario, erro }: CamposDemandaProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {formulario.campos.map((campo) => {
        const { codigo, rotulo, tipo, tamanhoMaximo } = campo;
        const textoLongo = tipo === 'texto' && (tamanhoMaximo ?? 0) > 200;

        return (
          <div key={codigo} className={textoLongo ? 'sm:col-span-2' : undefined}>
            <FormField
              label={tipo === 'valor' ? `${rotulo} (R$)` : rotulo}
              required
              error={erro?.campo === codigo ? erro.mensagem : undefined}
            >
              {(props) => textoLongo ? (
                <Textarea {...props} name={codigo} maxLength={tamanhoMaximo} />
              ) : (
                <Input
                  {...props}
                  name={codigo}
                  type={tipo === 'data' ? 'date' : 'text'}
                  min={tipo === 'data' ? '0001-01-01' : undefined}
                  max={tipo === 'data' ? '9999-12-31' : undefined}
                  maxLength={tamanhoMaximo}
                  inputMode={tipo === 'valor' ? 'decimal' : undefined}
                  placeholder={sugestoesDeEntrada[tipo]}
                />
              )}
            </FormField>
          </div>
        );
      })}
      <FormField
        label={formulario.dataLimiteObrigatoria ? 'Data desejada' : 'Data desejada (opcional)'}
        required={formulario.dataLimiteObrigatoria}
        description="Informe quando gostaria de receber a resposta. A fila segue o prazo de atendimento do tipo de chamado."
      >
        {(props) => <Input {...props} name={nomeDataLimite} type="date" min="0001-01-01" max="9999-12-31" />}
      </FormField>
    </div>
  );
}
