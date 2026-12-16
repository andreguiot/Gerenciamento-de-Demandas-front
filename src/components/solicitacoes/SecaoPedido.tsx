import { useId } from 'react';
import type { ReactNode } from 'react';

export function SecaoPedido({ titulo, children }: { titulo: string; children: ReactNode }) {
  const id = useId();

  return (
    <section aria-labelledby={id} className="space-y-4 rounded-xl border border-outline bg-white p-4 sm:p-6">
      <h2 id={id} className="border-b border-outline pb-3 font-heading text-lg text-primary">{titulo}</h2>
      {children}
    </section>
  );
}
