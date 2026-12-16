import type { RespostaLogin, Sessao } from '../types/auth';

const chaveSessao = 'alocc.sessao';
const ouvintes = new Set<() => void>();
let sessaoAtual = lerSessao();
let timer: ReturnType<typeof setTimeout> | undefined;

function lerSessao(): Sessao | null {
  try {
    const valor = window.sessionStorage.getItem(chaveSessao);
    if (!valor) return null;

    const sessao: Sessao = JSON.parse(valor);
    if (
      typeof sessao?.accessToken === 'string'
      && sessao.accessToken
      && Number.isFinite(sessao.expiraEm)
      && sessao.expiraEm > Date.now()
      && Array.isArray(sessao.usuario?.atribuicoes)
    ) {
      return sessao;
    }

    window.sessionStorage.removeItem(chaveSessao);
  } catch {
    // A autenticação na aba também funciona quando o armazenamento está indisponível.
  }

  return null;
}

function atualizarSessao(sessao: Sessao | null) {
  sessaoAtual = sessao;
  try {
    if (sessao) window.sessionStorage.setItem(chaveSessao, JSON.stringify(sessao));
    else window.sessionStorage.removeItem(chaveSessao);
  } catch {
    // A sessão continua disponível em memória.
  }

  agendarExpiracao();
  ouvintes.forEach((ouvinte) => ouvinte());
}

function agendarExpiracao() {
  clearTimeout(timer);
  if (sessaoAtual) {
    timer = setTimeout(encerrarSessao, Math.max(0, sessaoAtual.expiraEm - Date.now()));
  }
}

export function iniciarSessao({ accessToken, expiresIn, usuario }: RespostaLogin) {
  atualizarSessao({ accessToken, usuario, expiraEm: Date.now() + expiresIn * 1000 });
}

export function encerrarSessao() {
  atualizarSessao(null);
}

export function obterSessao() {
  return sessaoAtual && sessaoAtual.expiraEm > Date.now() ? sessaoAtual : null;
}

export function observarSessao(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => { ouvintes.delete(ouvinte); };
}

agendarExpiracao();
