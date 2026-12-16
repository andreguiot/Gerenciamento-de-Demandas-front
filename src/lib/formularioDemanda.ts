import type { CampoFormularioDemanda } from '../types/tiposDemanda';

export const limiteAnexos = 3;
export const limiteBytesAnexo = 5 * 1024 * 1024;

export function normalizarCampoDemanda(campo: CampoFormularioDemanda, entrada: string) {
  const valor = entrada.trim();

  if (campo.tipo === 'cnpj') {
    const cnpj = valor.toUpperCase().replace(/[./-]/g, '');
    return /^[A-Z0-9]{12}\d{2}$/.test(cnpj) ? cnpj : undefined;
  }

  if (campo.tipo === 'valor') {
    let decimal = valor;
    if (/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(valor)) {
      decimal = valor.replaceAll('.', '');
    }
    decimal = decimal.replace(',', '.');
    return /^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$/.test(decimal) ? decimal : undefined;
  }

  if (campo.tipo === 'data') {
    return /^(?!0000)\d{4}-\d{2}-\d{2}$/.test(valor) ? valor : undefined;
  }

  return valor && !valor.includes('\0') && valor.length <= (campo.tamanhoMaximo ?? Infinity)
    ? valor
    : undefined;
}
