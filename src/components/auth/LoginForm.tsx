import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent, Ref } from 'react';
import { FormField } from '../forms/FormField';
import { Button } from '../ui/Button';
import { Input } from '../ui/Controls';

interface LoginFormProps {
  email: string;
  senha: string;
  senhaRef: Ref<HTMLInputElement>;
  enviando: boolean;
  erro: string | null;
  onEmailChange: (email: string) => void;
  onSenhaChange: (senha: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function LoginForm({
  email, senha, senhaRef, enviando, erro, onEmailChange, onSenhaChange, onSubmit,
}: LoginFormProps) {
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const IconeSenha = senhaVisivel ? EyeOff : Eye;

  return (
    <div className="rounded-xl border border-outline bg-white p-6 sm:p-8">
      <h3 className="font-heading text-2xl text-primary">Entrar na Alocc</h3>
      <form className="mt-6 grid gap-4" onSubmit={onSubmit} aria-busy={enviando}>
        <FormField label="E-mail" required>
          {(props) => (
            <Input
              {...props}
              name="email"
              type="email"
              autoComplete="username"
              maxLength={254}
              value={email}
              onChange={(event) => onEmailChange(event.target.value)}
              disabled={enviando}
            />
          )}
        </FormField>
        <FormField label="Senha" required>
          {(props) => (
            <div className="relative">
              <Input
                {...props}
                ref={senhaRef}
                name="senha"
                type={senhaVisivel ? 'text' : 'password'}
                autoComplete="current-password"
                maxLength={256}
                value={senha}
                onChange={(event) => onSenhaChange(event.target.value)}
                disabled={enviando}
                className="pr-13"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-md text-on-surface-muted hover:bg-surface-subtle"
                aria-label={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'}
                aria-controls={props.id}
                onClick={() => setSenhaVisivel((visivel) => !visivel)}
              >
                <IconeSenha size={18} aria-hidden="true" />
              </button>
            </div>
          )}
        </FormField>
        {erro && (
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">
            {erro}
          </p>
        )}
        <Button type="submit" disabled={enviando} className="mt-1 w-full">
          <LogIn size={18} aria-hidden="true" />
          {enviando ? 'Entrando…' : 'Entrar na plataforma'}
        </Button>
      </form>
    </div>
  );
}
