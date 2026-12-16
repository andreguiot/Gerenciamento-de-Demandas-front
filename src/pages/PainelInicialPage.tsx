import { PageHeader } from '../components/PageHeader';
import { paineis } from '../data/papeis';
import { useSessao } from '../hooks/useSessao';
import type { Papel } from '../types/auth';

export function PainelInicialPage({ papel }: { papel: Papel }) {
  const sessao = useSessao();
  const painel = paineis[papel];

  return (
    <>
      <PageHeader title={painel.titulo} description={painel.descricao} />
      <p className="rounded-xl border border-outline bg-white p-6">
        Sessão iniciada como <strong>{sessao?.usuario.nome}</strong>.
      </p>
    </>
  );
}
