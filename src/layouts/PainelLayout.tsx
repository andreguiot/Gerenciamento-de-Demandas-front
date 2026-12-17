import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import type { SidebarProps } from '../components/Sidebar';

interface PainelLayoutProps {
  sidebar: SidebarProps;
}

export function PainelLayout({ sidebar }: PainelLayoutProps) {
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-dvh flex-col lg:fixed lg:inset-0 lg:min-h-0 lg:flex-row lg:overflow-hidden">
      <a
        href="#conteudo-principal"
        className="sr-only rounded-md bg-white px-4 py-2 text-primary focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10"
      >
        Ir para o conteúdo
      </a>
      <Sidebar {...sidebar} />
      <main key={pathname} id="conteudo-principal" tabIndex={-1} className="min-w-0 flex-1 px-4 py-6 md:p-8 lg:overflow-y-auto lg:overscroll-y-none">
        <div className="mx-auto max-w-screen-2xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
