import { isAxiosError } from 'axios';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { papelInicial } from '../../data/papeis';
import { iniciarSessao } from '../../lib/sessao';
import { autenticar } from '../../services/auth';
import { LoginForm } from '../auth/LoginForm';
import { ListaContasDemo } from './ListaContasDemo';

const senhaDemo: string | undefined = import.meta.env.VITE_DEMO_PASSWORD || undefined;

function mensagemFalha(erro: unknown) {
  if (isAxiosError(erro)) {
    if (erro.response?.status === 401) return 'E-mail ou senha inválidos.';
    if (erro.response?.status === 400) return 'Confira o e-mail e a senha informados.';
  }

  return 'Não foi possível entrar. Tente novamente em instantes.';
}

export function LoginSection() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [emailDemo, setEmailDemo] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const senhaRef = useRef<HTMLInputElement>(null);
  const requisicao = useRef<AbortController | null>(null);

  useEffect(() => () => requisicao.current?.abort(), []);

  function selecionarConta(emailDaConta: string) {
    setEmail(emailDaConta);
    setEmailDemo(emailDaConta);
    setSenha(senhaDemo ?? '');
    setErro(null);
    senhaRef.current?.focus();
  }

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requisicao.current) return;

    const controller = new AbortController();
    requisicao.current = controller;
    setEnviando(true);
    setErro(null);

    try {
      const sessao = await autenticar({ email: email.trim(), senha }, controller.signal);
      if (controller.signal.aborted) return;

      if (!papelInicial(sessao.usuario)) {
        setErro('Esta conta não tem um perfil com acesso à plataforma.');
        return;
      }

      iniciarSessao(sessao);
    } catch (falha) {
      if (!controller.signal.aborted) setErro(mensagemFalha(falha));
    } finally {
      requisicao.current = null;
      if (!controller.signal.aborted) setEnviando(false);
    }
  }

  return (
    <section id="login" aria-labelledby="titulo-acesso" className="landing-section py-8 lg:py-12">
      <div className="mx-auto grid w-full max-w-[1200px] items-start gap-8 px-6 md:grid-cols-2 lg:gap-12">
        <div>
          <h2 id="titulo-acesso" className="font-heading text-3xl text-primary md:text-4xl">Acesse a plataforma</h2>
          <p className="mt-3 max-w-prose text-on-surface-muted">
            A plataforma usa controle de acesso por papéis (RBAC). O papel define o que a conta pode fazer e o escopo define quais chamados ela pode acessar. Os escopos previstos são RH, Financeiro, Compliance, Comercial, Operações, Jurídico e Empresa.
          </p>
          <p className="mt-2 max-w-prose text-on-surface-muted">
            Nesta demonstração, estão disponíveis contas para todos os escopos, cada uma com acesso apenas aos tipos de chamado autorizados.
          </p>
          <p className="mb-3 mt-5 text-sm font-semibold text-primary">Contas de demonstração</p>
          <ListaContasDemo emailSelecionado={emailDemo} disabled={enviando} selecionar={selecionarConta} />
          {senhaDemo && (
            <p className="mt-3 rounded-lg border border-outline bg-surface-subtle px-4 py-3 text-sm text-on-surface-muted">
              Exclusiva para testes. Todas as contas usam a senha{' '}
              <code className="break-all font-semibold text-primary">{senhaDemo}</code>.
              Selecione uma conta para preencher o e-mail e a senha.
            </p>
          )}
        </div>
        <LoginForm
          email={email}
          senha={senha}
          senhaRef={senhaRef}
          enviando={enviando}
          erro={erro}
          onEmailChange={(valor) => {
            if (emailDemo && senha === senhaDemo) setSenha('');
            setEmail(valor);
            setEmailDemo(null);
            setErro(null);
          }}
          onSenhaChange={(valor) => { setSenha(valor); setErro(null); }}
          onSubmit={enviar}
        />
      </div>
    </section>
  );
}
