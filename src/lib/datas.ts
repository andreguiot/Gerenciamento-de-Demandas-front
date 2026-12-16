const formatoLocal = new Intl.DateTimeFormat('pt-BR');
const formatoDataCivil = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' });
const formatoDataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

export function formatarData(iso: string) {
  // Prazos sem horário são datas civis e não mudam com o fuso.
  const formato = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? formatoDataCivil : formatoLocal;
  return formato.format(new Date(iso));
}

export function formatarDataHora(iso: string) {
  return formatoDataHora.format(new Date(iso));
}
