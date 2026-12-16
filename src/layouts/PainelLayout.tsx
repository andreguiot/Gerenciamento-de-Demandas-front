import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import type { SidebarProps } from '../components/Sidebar';

interface PainelLayoutProps {
  sidebar: SidebarProps;
}

export function PainelLayout({ sidebar }: PainelLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <a
        href="#conteudo-principal"
        className="sr-only rounded-md bg-white px-4 py-2 text-primary focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10"
      >
        Ir para o conteúdo
      </a>
      <Sidebar {...sidebar} />
      <main id="conteudo-principal" tabIndex={-1} className="min-w-0 flex-1 px-4 py-6 md:p-8">
        <div className="mx-auto max-w-screen-2xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
