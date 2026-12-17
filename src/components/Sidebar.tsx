import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

interface SidebarLink {
  to: string;
  label: string;
  end?: boolean;
  icon?: ReactNode;
}

export interface SidebarProps {
  brand: ReactNode;
  links: readonly SidebarLink[];
  abaixoDoMenu?: ReactNode;
  footer?: ReactNode;
}

export function Sidebar({ brand, links, abaixoDoMenu, footer }: SidebarProps) {
  return (
    <aside className="flex flex-col justify-between bg-primary text-white lg:w-60 lg:shrink-0">
      <div className="space-y-6 p-4 lg:min-h-0 lg:overflow-y-auto lg:overscroll-y-none lg:p-6">
        <div className="font-heading text-xl">{brand}</div>
        <nav aria-label="Menu principal">
          <ul className="flex flex-wrap gap-1 lg:flex-col">
            {links.map(({ to, label, end, icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-white ${isActive
                      ? 'bg-primary-container font-semibold text-white'
                      : 'text-on-primary-container hover:bg-primary-container hover:text-white'}`
                  }
                >
                  {icon && <span aria-hidden="true">{icon}</span>}
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        {abaixoDoMenu}
      </div>
      {footer && <div className="shrink-0 border-t border-primary-container p-4 lg:p-6">{footer}</div>}
    </aside>
  );
}
