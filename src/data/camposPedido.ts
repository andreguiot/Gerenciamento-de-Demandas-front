import { formatarData } from '../lib/datas';

const rotulosCampos: Record<string, string> = {
  razao_social: 'Razão social',
  cnpj: 'CNPJ',
  objeto_contrato: 'Objeto do contrato',
  valor: 'Valor',
  vigencia_inicio: 'Início da vigência',
  vigencia_fim: 'Fim da vigência',
  nome_cliente: 'Nome do cliente',
  tipo_servico_contratado: 'Tipo de serviço',
  condicoes_comerciais: 'Condições comerciais',
  assessor_responsavel: 'Assessor responsável',
};

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function rotuloCampoPedido(codigo: string) {
  if (Object.hasOwn(rotulosCampos, codigo)) return rotulosCampos[codigo];
  const palavras = codigo.replaceAll('_', ' ');
  return palavras.charAt(0).toLocaleUpperCase('pt-BR') + palavras.slice(1);
}

export function formatarCampoPedido(codigo: string, valor: string) {
  if (codigo === 'cnpj') return valor.replace(/^(\w{2})(\w{3})(\w{3})(\w{4})(\d{2})$/, '$1.$2.$3/$4-$5');
  if (codigo === 'valor' && /^\d+(?:\.\d{1,2})?$/.test(valor)) return moeda.format(Number(valor));
  if (['vigencia_inicio', 'vigencia_fim'].includes(codigo) && /^\d{4}-\d{2}-\d{2}$/.test(valor)
    && Number.isFinite(Date.parse(valor))) return formatarData(valor);
  return valor;
}
