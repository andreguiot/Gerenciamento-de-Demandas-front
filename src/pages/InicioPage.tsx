import { Navigate } from 'react-router-dom';
import { GovernancaSection } from '../components/landing/GovernancaSection';
import { HeroSection } from '../components/landing/HeroSection';
import { LoginSection } from '../components/landing/LoginSection';
import { RecursosSection } from '../components/landing/RecursosSection';
import { paineis, papelInicial } from '../data/papeis';
import { useSessao } from '../hooks/useSessao';
import { LandingLayout } from '../layouts/LandingLayout';

export function InicioPage() {
  const sessao = useSessao();
  const papel = sessao ? papelInicial(sessao.usuario) : null;

  if (papel) return <Navigate to={paineis[papel].caminho} replace />;

  return (
    <LandingLayout>
      <HeroSection />
      <RecursosSection />
      <GovernancaSection />
      <LoginSection />
    </LandingLayout>
  );
}
