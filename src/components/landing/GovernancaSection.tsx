const etapas = [
  { titulo: 'Abertura', texto: 'Registre o pedido com as informações e os anexos necessários.' },
  { titulo: 'Análise', texto: 'Acompanhe o status e envie complementos quando solicitado.' },
  { titulo: 'Conclusão', texto: 'Consulte a resposta do Jurídico no próprio pedido.' },
];

export function GovernancaSection() {
  return (
    <section id="governanca" aria-labelledby="titulo-governanca" className="landing-section bg-primary py-10 text-white lg:py-16">
      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-8 px-6 lg:grid-cols-[5fr_7fr]">
        <div>
          <h2 id="titulo-governanca" className="text-balance font-heading text-3xl md:text-4xl">
            Governança do atendimento
          </h2>
          <p className="mt-4 max-w-prose leading-relaxed text-on-primary-container">
            Cada solicitação fica disponível para quem a abriu, com os dados do pedido e o andamento do atendimento.
          </p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-3">
          {etapas.map(({ titulo, texto }) => (
            <li key={titulo} className="rounded-xl bg-primary-container p-5">
              <h3 className="font-heading text-base font-bold">{titulo}</h3>
              <p className="mt-3 text-sm leading-relaxed text-on-primary-container">{texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
