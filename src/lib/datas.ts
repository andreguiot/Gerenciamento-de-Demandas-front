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

export function formatarTempoDecorrido(iso: string, agora = Date.now()): string {
  const minutos = Math.floor(Math.max(0, agora - new Date(iso).getTime()) / 60_000);
  if (minutos < 1) return 'há instantes';
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `há ${horas}h`;
  const dias = Math.floor(horas / 24);
  return dias === 1 ? 'há 1 dia' : `há ${dias} dias`;
}
