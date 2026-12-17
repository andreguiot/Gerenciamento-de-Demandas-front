export interface CampoFormularioDemanda {
  codigo: string;
  rotulo: string;
  tipo: 'texto' | 'cnpj' | 'valor' | 'data';
  tamanhoMaximo?: number;
}

export interface PerguntaChecklist {
  codigo: string;
  texto: string;
  obrigatoria: boolean;
  exigeConfirmacao: boolean;
}

export interface FormularioTipoDemanda {
  campos: CampoFormularioDemanda[];
  dataLimiteObrigatoria: boolean;
  anexoObrigatorio: boolean;
}

export interface TipoDemanda {
  prazoDiasUteis: number;
  id: string;
  nome: string;
  checklist: PerguntaChecklist[];
  formulario: FormularioTipoDemanda | null;
}
