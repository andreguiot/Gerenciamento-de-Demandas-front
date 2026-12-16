import { LogOut } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { paineis, papelInicial } from '../../data/papeis';
import { useSessao } from '../../hooks/useSessao';
import { PainelLayout } from '../../layouts/PainelLayout';
import { encerrarSessao } from '../../lib/sessao';
import type { Papel } from '../../types/auth';
import { Marca } from '../ui/Marca';

interface PainelProtegidoProps {
  papel: Papel;
}

export function PainelProtegido({ papel }: PainelProtegidoProps) {
  const sessao = useSessao();
  if (!sessao) return <Navigate to="/#login" replace />;

  const atribuicao = sessao.usuario.atribuicoes.find((item) => item.papel === papel);
  if (!atribuicao) {
    const destino = papelInicial(sessao.usuario);
    return <Navigate to={destino ? paineis[destino].caminho : '/#login'} replace />;
  }

  const painel = paineis[papel];

  return (
    <PainelLayout sidebar={{
      brand: <Marca />,
      links: [{ to: painel.caminho, label: painel.titulo }],
      footer: (
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-semibold">{sessao.usuario.nome}</p>
            <p className="truncate text-sm text-on-primary-container">
              {painel.perfil} · {atribuicao.escopoNome}
            </p>
          </div>
          <button
            type="button"
            aria-label="Sair da plataforma"
            className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-primary-container focus-visible:outline-white"
            onClick={encerrarSessao}
          >
            <LogOut size={20} aria-hidden="true" />
          </button>
        </div>
      ),
    }} />
  );
}
