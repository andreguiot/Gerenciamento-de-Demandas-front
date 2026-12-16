import { ArrowDown, ClipboardList, ListOrdered, SearchCheck } from 'lucide-react';
import fotoSala from '../../assets/sala-alocc.jpg';

const destaques = [
  { icon: ClipboardList, titulo: 'Entrada padronizada', texto: 'Formulários e checklists para cada tipo de demanda.' },
  { icon: ListOrdered, titulo: 'Fila priorizada', texto: 'O atendimento é organizado por prioridade, prazo e esforço.' },
  { icon: SearchCheck, titulo: 'Rastreabilidade', texto: 'Acompanhe o status, as pendências e a resposta de cada pedido.' },
];

export function HeroSection() {
  return (
    <section aria-labelledby="titulo-landing">
      <div className="landing-hero-frame mx-auto max-w-[1200px] gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-7">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 text-center sm:gap-4">
          <h1 id="titulo-landing" className="text-balance font-heading text-[clamp(1.75rem,4.5vw,3.25rem)] leading-tight tracking-tight text-primary">
            Gestão de Demandas Corporativas
          </h1>
          <p className="max-w-2xl text-pretty text-base leading-relaxed text-on-surface-muted sm:text-lg">
            Centralize as solicitações e necessidades da sua empresa, acompanhe prazos e pendências da abertura até a resposta.
          </p>
          <div className="mt-1 flex flex-wrap justify-center gap-3">
            <a href="#login" className="landing-action landing-action-primary">
              Entrar na plataforma
              <ArrowDown size={17} aria-hidden="true" />
            </a>
            <a href="#recursos" className="landing-action landing-action-secondary">Conhecer recursos</a>
          </div>
        </div>
        <div className="grid min-h-0 min-w-0 place-items-center [container-type:size]">
          <img
            src={fotoSala}
            alt="Sala de reunião com mesa de madeira e cadeiras verde-escuras"
            width={2079}
            height={756}
            className="max-h-[100cqh] w-auto max-w-full rounded-xl object-contain"
            fetchPriority="high"
          />
        </div>
      </div>
      <div className="mx-auto max-w-[1200px] px-4 pb-10 sm:px-6 sm:pb-16">
        <ul className="grid divide-y divide-outline overflow-hidden rounded-xl border border-outline bg-surface-subtle md:grid-cols-3 md:divide-x md:divide-y-0">
          {destaques.map(({ icon: Icone, titulo, texto }, indice) => (
            <li key={titulo} className="flex items-start gap-4 p-6">
              <Icone size={22} aria-hidden="true" className={indice === 1 ? 'shrink-0 text-accent' : 'shrink-0 text-primary'} />
              <div>
                <h2 className="font-heading text-sm font-bold text-primary">{titulo}</h2>
                <p className="mt-2 text-sm leading-relaxed text-on-surface-muted">{texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
