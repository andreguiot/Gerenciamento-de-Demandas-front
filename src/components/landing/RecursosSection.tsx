import { CalendarClock, FileCheck2, Gauge } from 'lucide-react';

const recursos = [
  {
    icon: FileCheck2,
    titulo: 'Abertura guiada',
    texto: 'Selecione um serviço disponível para sua área e veja os campos, o checklist e os anexos exigidos.',
  },
  {
    icon: CalendarClock,
    titulo: 'Controle de prazos',
    texto: 'A fila mostra a data-limite e destaca os chamados com prazo próximo ou vencido.',
  },
  {
    icon: Gauge,
    titulo: 'Esforço e priorização',
    texto: 'O Jurídico estima o esforço em horas e registra a justificativa ao definir ou ajustar a ordem de atendimento.',
  },
];

export function RecursosSection() {
  return (
    <section id="recursos" aria-labelledby="titulo-recursos" className="landing-section border-y border-outline bg-surface-subtle py-10 lg:py-16">
      <div className="mx-auto w-full max-w-[1200px] px-6">
        <h2 id="titulo-recursos" className="max-w-2xl text-balance font-heading text-3xl text-primary md:text-4xl">
          Do pedido à resposta do Jurídico
        </h2>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {recursos.map(({ icon: Icone, titulo, texto }) => (
            <li key={titulo} className="rounded-xl border border-outline bg-white p-6 lg:p-8">
              <div className="mb-5 grid size-11 place-items-center rounded-md bg-surface-subtle text-primary">
                <Icone size={22} aria-hidden="true" />
              </div>
              <h3 className="font-heading text-lg font-bold text-primary">{titulo}</h3>
              <p className="mt-3 leading-relaxed text-on-surface-muted">{texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
