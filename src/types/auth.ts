export type Papel = 'SOLICITANTE' | 'ATENDENTE_JURIDICO';

export interface AtribuicaoPapel {
  papel: Papel;
  escopoId: string;
  escopoNome: string;
  escopoTipo: string;
}

export interface UsuarioAutenticado {
  id: string;
  nome: string;
  email: string;
  atribuicoes: AtribuicaoPapel[];
}

export interface Credenciais {
  email: string;
  senha: string;
}

export interface RespostaLogin {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  usuario: UsuarioAutenticado;
}

export interface Sessao {
  accessToken: string;
  expiraEm: number;
  usuario: UsuarioAutenticado;
}
