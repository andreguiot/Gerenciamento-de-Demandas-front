import { LogIn } from 'lucide-react';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Marca } from '../components/ui/Marca';

interface LandingLayoutProps {
  children: ReactNode;
}

const links = [
  { href: '#recursos', titulo: 'Recursos' },
  { href: '#governanca', titulo: 'Governança' },
  { href: '#login', titulo: 'Contas demo' },
];

export function LandingLayout({ children }: LandingLayoutProps) {
  useEffect(() => {
    // Fragmentos já presentes ao montar a landing (por exemplo, após sair do painel).
    const sectionId = window.location.hash.slice(1);
    document.getElementById(sectionId)?.scrollIntoView({ block: 'start' });
  }, []);

  return (
    <div id="topo" className="landing-page flex min-h-screen flex-col">
      <a
        href="#conteudo-principal"
        className="sr-only rounded-md bg-white px-4 py-2 text-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-40"
      >
        Ir para o conteúdo
      </a>
      <header className="sticky top-0 z-30 h-[var(--landing-header-height)] border-b border-outline bg-surface">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-6 px-6">
          <a href="#topo" aria-label="Alocc — início" className="inline-flex rounded-md bg-primary px-3 py-1.5">
            <Marca />
          </a>
          <nav aria-label="Navegação principal" className="hidden items-center gap-8 text-sm text-on-surface-muted md:flex">
            {links.map(({ href, titulo }) => (
              <a key={href} href={href} className="hover:text-primary hover:underline">{titulo}</a>
            ))}
          </nav>
          <a href="#login" className="landing-action landing-action-primary">
            <LogIn size={17} aria-hidden="true" />
            Login
          </a>
        </div>
      </header>
      <main id="conteudo-principal" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <footer className="border-t border-outline bg-surface-subtle py-8">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-12 gap-y-5 px-6 text-sm text-on-surface-muted">
          <div className="flex flex-wrap items-center gap-4">
            <a href="#topo" aria-label="Alocc — voltar ao início" className="inline-flex rounded-md bg-primary px-2.5 py-1.5">
              <Marca className="h-7" />
            </a>
            <span>© {new Date().getFullYear()} Alocc Gestão de Chamados</span>
          </div>
          <nav aria-label="Navegação do rodapé" className="flex flex-wrap gap-5">
            {links.map(({ href, titulo }) => (
              <a key={href} href={href} className="hover:text-primary hover:underline">{titulo}</a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
