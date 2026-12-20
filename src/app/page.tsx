// Web pública (somosrepi.com).
// Textos y precios provisionales: se ajustan cuando cerremos el precio y la marca.
import {
  BellRing,
  Cake,
  ChartColumnIncreasing,
  Gift,
  MessageCircle,
  ScanLine,
  Star,
  Store,
} from "lucide-react";
import { WalletCardMock } from "@/components/wallet-card-mock";
import { contactHref, site } from "@/lib/site";

const steps = [
  {
    title: "Ponemos tu cartel con QR",
    text: "Te dejamos la tarjeta configurada con tu logo y tu premio, y un cartel para el mostrador.",
  },
  {
    title: "Tu cliente lo escanea",
    text: "Con la cámara del móvil. En 10 segundos tiene tu tarjeta en Apple Wallet o Google Wallet. Sin descargar nada.",
  },
  {
    title: "Cada visita, un sello",
    text: "Tu empleado la escanea con su móvil. Al completar la tarjeta, premio. Y el móvil del cliente le recuerda volver.",
  },
];

const features = [
  {
    icon: Gift,
    title: "Sellos y premios",
    text: "10 cafés, el siguiente gratis. 5 cortes, un descuento. Tú decides el premio.",
  },
  {
    icon: BellRing,
    title: "Avisos en su móvil",
    text: "«Te falta 1 sello», «Te echamos de menos». Llegan solos a la pantalla de bloqueo.",
  },
  {
    icon: Cake,
    title: "Cumpleaños",
    text: "Un regalo el día de su cumpleaños para que se acuerden de ti.",
  },
  {
    icon: Star,
    title: "Más reseñas en Google",
    text: "Después de su visita, le pedimos que te deje una reseña.",
  },
  {
    icon: ChartColumnIncreasing,
    title: "Informe cada mes",
    text: "Cuántos clientes han vuelto y cuánto te ha traído. Por email, sin entrar en ningún panel.",
  },
  {
    icon: ScanLine,
    title: "Sin aparatos",
    text: "Tus empleados sellan con su propio móvil. No hace falta comprar nada.",
  },
];

const sectors = [
  "Cafeterías",
  "Barberías",
  "Peluquerías",
  "Uñas y estética",
  "Restaurantes",
  "Panaderías",
  "Lavacoches",
  "Gimnasios y estudios",
];

const faqs = [
  {
    q: "¿Mis clientes tienen que descargarse una app?",
    a: "No. La tarjeta se guarda en la cartera que ya viene en el móvil: Apple Wallet en iPhone y Google Wallet en Android.",
  },
  {
    q: "¿Funciona en Android?",
    a: "Sí. Funciona en Samsung, Xiaomi y casi cualquier Android con Google Wallet, y en todos los iPhone recientes.",
  },
  {
    q: "¿Qué datos pedís a mis clientes?",
    a: "Solo su nombre y el día de su cumpleaños. Ni teléfono ni email. Los datos se guardan en servidores de la Unión Europea.",
  },
  {
    q: "¿Tengo que comprar algún aparato?",
    a: "No. Tus empleados escanean la tarjeta con su propio móvil.",
  },
  {
    q: "¿Quién me lo configura?",
    a: "Nosotros. Vamos a tu local en Madrid, lo dejamos funcionando y te damos soporte por WhatsApp.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      {/* Cabecera */}
      <header className="sticky top-0 z-20 border-b border-ink/5 bg-paper/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <a href="#" className="text-2xl font-black tracking-tight text-ink">
            repi<span className="text-stamp">.</span>
          </a>
          <nav className="hidden items-center gap-8 text-sm text-ink/70 md:flex">
            <a href="#como-funciona" className="hover:text-ink">
              Cómo funciona
            </a>
            <a href="#funciones" className="hover:text-ink">
              Funciones
            </a>
            <a href="#preguntas" className="hover:text-ink">
              Preguntas
            </a>
          </nav>
          <a
            href={contactHref}
            className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper transition hover:bg-stamp"
          >
            Pruébalo gratis
          </a>
        </div>
      </header>

      <main className="flex-1">
        {/* Portada */}
        <section className="mx-auto grid max-w-6xl items-center gap-16 px-5 pb-20 pt-14 md:grid-cols-2 md:pt-24">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-mustard/25 px-3 py-1 text-sm font-medium text-ink">
              <Store className="size-4" aria-hidden="true" /> Para negocios de barrio en Madrid
            </p>
            <h1 className="text-5xl font-black leading-[1.05] tracking-tight text-ink sm:text-6xl">
              Haz que tus clientes <span className="text-stamp">repitan.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/75">
              La tarjeta de sellos de tu negocio, en el móvil de tus clientes. En
              Apple Wallet y Google Wallet. Sin app, sin papel y sin tarjetas perdidas.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href={contactHref}
                className="rounded-full bg-stamp px-7 py-3.5 text-center font-semibold text-white shadow-lg shadow-stamp/25 transition hover:bg-ink"
              >
                Pruébalo gratis 30 días
              </a>
              <a
                href="#como-funciona"
                className="rounded-full border border-ink/15 px-7 py-3.5 text-center font-semibold text-ink transition hover:border-ink"
              >
                Cómo funciona
              </a>
            </div>
            <p className="mt-4 text-sm text-ink/55">
              Te lo dejamos funcionando en tu local. Sin permanencia durante la prueba.
            </p>
          </div>
          <div className="pt-8 md:pt-0">
            <WalletCardMock />
          </div>
        </section>

        {/* Cómo funciona */}
        <section id="como-funciona" className="scroll-mt-20 bg-ink py-20 text-paper">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
              Así de fácil
            </h2>
            <p className="mt-3 max-w-xl text-paper/70">
              Como la tarjeta de cartón de siempre, pero que no se pierde y le
              recuerda a tu cliente que vuelva.
            </p>
            <ol className="mt-12 grid gap-6 md:grid-cols-3">
              {steps.map((step, i) => (
                <li key={step.title} className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
                  <span className="grid size-10 place-items-center rounded-full bg-stamp text-lg font-black">
                    {i + 1}
                  </span>
                  <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-paper/70">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Funciones */}
        <section id="funciones" className="scroll-mt-20 py-20">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="text-3xl font-black tracking-tight text-ink sm:text-4xl">
              Todo para que vuelvan
            </h2>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5">
                  <Icon className="size-7 text-stamp" aria-hidden="true" />
                  <h3 className="mt-4 text-lg font-bold text-ink">{title}</h3>
                  <p className="mt-2 leading-relaxed text-ink/70">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Para quién */}
        <section className="pb-20">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
              Pensado para negocios donde los clientes vuelven
            </h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {sectors.map((sector) => (
                <li
                  key={sector}
                  className="rounded-full border border-ink/10 bg-white px-4 py-2 text-sm font-medium text-ink"
                >
                  {sector}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Oferta */}
        <section className="px-5 pb-20">
          <div className="mx-auto max-w-6xl rounded-[2rem] bg-stamp px-6 py-14 text-center text-white sm:px-12">
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
              El primer mes, gratis
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-white/90">
              Sin tarjeta de crédito. Y precio especial para los 20 primeros negocios
              de Madrid.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href={contactHref}
                className="rounded-full bg-white px-7 py-3.5 font-semibold text-stamp transition hover:bg-ink hover:text-white"
              >
                Quiero probarlo
              </a>
              <span className="inline-flex items-center gap-2 text-sm text-white/85">
                <MessageCircle className="size-4" aria-hidden="true" /> Te respondemos
                en menos de 24 horas
              </span>
            </div>
          </div>
        </section>

        {/* Preguntas */}
        <section id="preguntas" className="scroll-mt-20 pb-24">
          <div className="mx-auto max-w-3xl px-5">
            <h2 className="text-3xl font-black tracking-tight text-ink sm:text-4xl">
              Preguntas frecuentes
            </h2>
            <div className="mt-8 divide-y divide-ink/10 rounded-3xl bg-white px-6 ring-1 ring-ink/5">
              {faqs.map((faq) => (
                <details key={faq.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                    {faq.q}
                    <span className="text-xl text-stamp transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-ink/70">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-ink/60 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-lg font-black text-ink">
            repi<span className="text-stamp">.</span>
          </span>
          <a href={`mailto:${site.contactEmail}`} className="hover:text-ink">
            {site.contactEmail}
          </a>
          <span>© {2026} Repi · Hecho en Madrid</span>
        </div>
      </footer>
    </div>
  );
}
