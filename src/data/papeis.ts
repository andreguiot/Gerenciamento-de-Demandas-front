import type { Papel, UsuarioAutenticado } from '../types/auth';

export const abrirDemanda = { caminho: '/solicitante/abrir-demanda', titulo: 'Abrir demanda' };
export const conversasSolicitante = '/solicitante/chats';

export const paineis = {
  SOLICITANTE: {
    caminho: '/solicitante/meus-pedidos',
    titulo: 'Meus pedidos',
    descricao: 'Acompanhe suas solicitações ao Jurídico.',
    perfil: 'Solicitante',
  },
  ATENDENTE_JURIDICO: {
    caminho: '/juridico/fila',
    titulo: 'Fila do Jurídico',
    descricao: 'Acompanhe as demandas em aberto, seus prazos e a ordem de atendimento.',
    perfil: 'Atendente jurídico',
  },
} satisfies Record<Papel, { caminho: string; titulo: string; descricao: string; perfil: string }>;

export function papelInicial(usuario: UsuarioAutenticado): Papel | null {
  if (usuario.atribuicoes.some(({ papel }) => papel === 'ATENDENTE_JURIDICO')) {
    return 'ATENDENTE_JURIDICO';
  }

  return usuario.atribuicoes.some(({ papel }) => papel === 'SOLICITANTE') ? 'SOLICITANTE' : null;
}

export function caminhoDetalhePedido(id: string) {
  return `${paineis.SOLICITANTE.caminho}/${encodeURIComponent(id)}`;
}

export function caminhoDemandaJuridica(id: string) {
  return `${paineis.ATENDENTE_JURIDICO.caminho}/${encodeURIComponent(id)}`;
}

export const juridicoKanban = '/juridico/kanban';
export const juridicoConcluidas = '/juridico/concluidas';
