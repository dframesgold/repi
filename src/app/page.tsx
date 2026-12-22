import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { LandingEffects } from "./landing/effects";
import "./landing/landing.css";

export default function Home() {
  return (
    <div className="repiLanding">
      <svg
        style={{ position: "absolute", width: 0, height: 0 }}
        aria-hidden="true"
      >
        <defs>
          <symbol id="arrow" viewBox="0 0 24 24">
            <path d="M5 19 19 5M5 5h14v14" />
          </symbol>
          <symbol id="down" viewBox="0 0 24 24">
            <path d="M12 3v18m-8-8 8 8 8-8" />
          </symbol>
          <symbol id="cup" viewBox="0 0 32 32">
            <path d="M4 10h19v7a9.5 9.5 0 0 1-19 0zm19 1h2a5 5 0 0 1-2 10h-1M4 29h20M10 6l1-3m5 3 1-3" />
          </symbol>
          <symbol id="cut" viewBox="0 0 32 32">
            <circle cx="7" cy="8" r="4.5" />
            <circle cx="7" cy="24" r="4.5" />
            <path d="M10 11 28 26M10 21 28 6" />
          </symbol>
          <symbol id="drop" viewBox="0 0 32 32">
            <path d="M16 2Q5 15 5 19a11 11 0 0 0 22 0Q27 15 16 2zM10 19q0 4 4 5" />
          </symbol>
          <symbol id="check" viewBox="0 0 24 24">
            <path d="M4 13l5 5L20 6" />
          </symbol>
          <symbol id="v" viewBox="0 0 100 100">
            <path
              fill="currentColor"
              fillRule="evenodd"
              stroke="none"
              d="M48 4H58L46 26C35 27 26 37 26 50C26 63 36 74 50 74C62 74 72 65 74 54L96 42V50A46 46 0 1 1 48 4ZM37 50A13 13 0 1 0 63 50A13 13 0 1 0 37 50ZM57 31L69 9Q71 5 76 5H98L86 27Q84 31 79 31Z"
            />
          </symbol>
          <symbol id="next" viewBox="0 0 24 24">
            <path d="M3 12h17M13 5l7 7-7 7" />
          </symbol>
          <symbol id="up" viewBox="0 0 24 24">
            <path d="M12 21V3M4 11l8-8 8 8" />
          </symbol>
          <symbol id="pin" viewBox="0 0 24 24">
            <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.6" />
          </symbol>
          <symbol id="gift" viewBox="0 0 24 24">
            <path d="M3 8h18v4H3zM5 12v9h14v-9M12 21V8C1 8 8-3 12 8c5-11 11 0 0 0" />
          </symbol>
          <symbol id="redo" viewBox="0 0 24 24">
            <path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" />
          </symbol>
          <symbol id="nail" viewBox="0 0 32 32">
            <path d="M5 3h7v10H5zM4 13h9q2 0 2 3v12H2V16q0-3 2-3Zm15 3c5-1 5-2 6-8 1 6 1 7 6 8-5 1-5 2-6 7-1-5-1-6-6-7Z" />
          </symbol>
        </defs>
      </svg>
      <div id="inicio"></div>
      <header>
        <a href="#inicio" className="brand" aria-label="Repi, inicio">
          <svg>
            <use href="#v" />
          </svg>
          Repi
        </a>
        <nav id="links">
          <a href="#como">Cómo funciona</a>
          <a href="#demo">Simulador</a>
          <a href="#precio">Calculadora</a>
          <a href="#preguntas">Preguntas</a>
        </nav>
        <a href="#contacto" className="button dark">
          Pedir demo{" "}
          <svg>
            <use href="#arrow" />
          </svg>
        </a>
        <button
          id="menu"
          aria-label="Menú"
          aria-expanded="false"
          aria-controls="links"
        >
          <i></i>
          <i></i>
        </button>
      </header>
      <main>
        <div className="journey">
          <div className="stage">
            <div className="space" aria-hidden="true">
              <div className="shadow"></div>
              <Image
                unoptimized
                loading="eager"
                src="/repi-qr.webp"
                alt=""
                className="poster"
                width={800}
                height={800}
              />
              <canvas></canvas>
            </div>
            <div className="messages">
              <section className="step intro active">
                <h1>
                  Haz que
                  <br />
                  <em>
                    vuelvan<span>.</span>
                    <svg
                      viewBox="0 0 360 35"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 27C103 4 262 -8 354 13Q360 16 355 19C240 9 113 20 7 34Q0 35 3 27"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                  </em>
                </h1>
                <p>
                  La tarjeta de sellos de tu negocio en Apple&nbsp;Wallet y
                  Google&nbsp;Wallet. Sin papel ni apps extra.
                </p>
                <div className="commands">
                  <a className="button primary" href="#demo">
                    Probar tarjeta{" "}
                    <svg>
                      <use href="#arrow" />
                    </svg>
                  </a>
                  <a className="more" href="#como">
                    Cómo funciona{" "}
                    <svg>
                      <use href="#down" />
                    </svg>
                  </a>
                </div>
              </section>
              <section className="step explain" inert={true}>
                <h2>
                  Del QR <br />
                  al{" "}
                  <em>
                    móvil<span>.</span>
                  </em>
                </h2>
                <ol>
                  <li>
                    <b>Tu cliente escanea el QR</b> del mostrador y guarda tu
                    tarjeta en el móvil.
                  </li>
                  <li>
                    <b>Tú añades un sello</b> con el móvil del negocio cada vez
                    que vuelve.
                  </li>
                  <li>
                    <b>Al completar la tarjeta</b>, se lleva el premio que tú
                    elijas.
                  </li>
                </ol>
                <a href="#demo" className="button primary">
                  Probar un sello{" "}
                  <svg>
                    <use href="#down" />
                  </svg>
                </a>
              </section>
              <section className="step simulate" inert={true}>
                <h2>
                  Tu propia <br />
                  <em>
                    tarjeta<span>.</span>
                  </em>
                </h2>
                <div
                  className="sectors"
                  role="group"
                  aria-label="Tipo de negocio"
                >
                  <button aria-pressed="true">Cafetería</button>
                  <button aria-pressed="false">Barbería</button>
                  <button aria-pressed="false">Lavadero</button>
                  <button aria-pressed="false">Estética</button>
                </div>
                <label className="personal">
                  Nombre del negocio
                  <input
                    id="custom"
                    maxLength={24}
                    autoComplete="off"
                    placeholder="Buena Taza"
                  />
                </label>
                <p id="explain">
                  Añade el último sello y prueba a canjear el premio.
                </p>
                <div className="commands">
                  <button id="stamp" className="button primary">
                    Añadir sello{" "}
                    <svg>
                      <use href="#cup" />
                    </svg>
                  </button>
                  <button id="reset">
                    <svg>
                      <use href="#redo" />
                    </svg>
                    Reiniciar
                  </button>
                </div>
                <a className="request" href="#contacto">
                  Quiero una demo para mi negocio{" "}
                  <svg>
                    <use href="#arrow" />
                  </svg>
                </a>
              </section>
            </div>
            <div id="wallet" inert={true}>
              <div className="device" aria-hidden="true">
                <div className="screen">
                  <div className="island"></div>
                  <div className="clock">9:41</div>
                  <svg className="status" viewBox="0 0 46 12">
                    <path d="M1 10V9m3 1V7m3 3V5m3 5V3M15 5q5-5 10 0m-8 2q3-3 6 0m-4 2h2" />
                    <rect x="30" y="3" width="12" height="7" rx="1.5" />
                    <path d="M45 6v1M33 6.5h6" strokeWidth="2.6" />
                  </svg>
                  <strong>Wallet</strong>
                  <div className="barcode"></div>
                </div>
              </div>
              <div className="cardPivot">
                <div className="walletCard">
                  <div className="cardTop">
                    <div className="shop">Buena Taza</div>
                    <svg>
                      <use href="#cup" />
                    </svg>
                  </div>
                  <div className="tapestry" aria-hidden="true"></div>
                  <div className="seals"></div>
                  <div className="cardBottom">
                    <span id="prize">Un café gratis</span>
                    <strong id="score" aria-live="polite">
                      7 / 8
                    </strong>
                  </div>
                </div>
              </div>
              <div className="notice" role="status">
                <svg>
                  <use href="#v" />
                </svg>
                <div>
                  <b>Buena Taza</b>
                  <span id="msg">Te queda un sello para tu café gratis.</span>
                </div>
              </div>
              <small>Simulación · Sin valor de canje</small>
            </div>
            <div className="rail">
              <a className="scroll" aria-label="Cómo funciona" href="#como">
                <svg>
                  <use href="#down" />
                </svg>
                <span>Desliza para explorar</span>
              </a>
              <div className="position">
                <span>01</span>
                <div className="bar">
                  <i></i>
                </div>
                03
              </div>
              <button id="motion" aria-pressed="true" aria-label="Movimiento">
                <svg className="pause" viewBox="0 0 24 24">
                  <path d="M8 5v14M16 5v14" />
                </svg>
                <svg className="play" viewBox="0 0 24 24">
                  <path d="m7 4 12 8-12 8Z" />
                </svg>
                <span>Movimiento</span>
              </button>
            </div>
          </div>
          <div id="como"></div>
          <div id="demo"></div>
        </div>
        <section id="precio" className="sheet">
          <div>
            <h2>
              ¿Te salen
              <br />
              <em>las cuentas?</em>
            </h2>
            <p>
              Ajusta la cuota y el margen de cada visita para ver cuántas
              visitas extra cubrirían el coste de Repi.
            </p>
            <small>Ejemplo por local, sin IVA. La cuota es orientativa.</small>
          </div>
          <div className="calculator">
            <label htmlFor="cost">
              Cuota mensual <output id="monthly">40 €</output>
            </label>
            <input
              id="cost"
              type="range"
              min="10"
              max="100"
              step="1"
              defaultValue="40"
            />
            <label htmlFor="profit">
              Margen por visita extra <output id="euros">2,00 €</output>
            </label>
            <input
              id="profit"
              type="range"
              min="0.5"
              max="25"
              step=".5"
              defaultValue="2"
            />
            <small>
              Resta del ticket los costes variables y el coste medio del premio.
            </small>
            <div className="total" aria-live="polite">
              <strong id="visits">20</strong>
              <span>
                visitas extra al mes
                <br />
                para cubrir la cuota
              </span>
            </div>
            <small>
              Es una estimación. Solo cuentan las visitas que no se habrían
              producido sin la tarjeta.
            </small>
          </div>
        </section>
        <section id="preguntas" className="sheet">
          <div>
            <h2>
              ¿Te quedan
              <br /> <em>dudas?</em>
            </h2>
            <a href="#demo" className="button dark">
              Volver a la demo{" "}
              <svg>
                <use href="#arrow" />
              </svg>
            </a>
          </div>
          <div className="answers">
            <details>
              <summary>¿Hace falta descargar una app?</summary>
              <p>
                El cliente guarda la tarjeta en Apple Wallet en iPhone o en
                Google Wallet en Android. Si ya tiene una cartera compatible, no
                necesita instalar nada más.
              </p>
            </details>
            <details>
              <summary>¿Necesito un lector para sellar?</summary>
              <p>
                Solo necesitas un móvil con cámara y conexión a internet. El
                equipo escanea el código de la tarjeta al cobrar y confirma la
                visita.
              </p>
            </details>
            <details>
              <summary>¿Quién elige el premio?</summary>
              <p>
                Tú eliges el regalo y cuántas compras hacen falta. Puede ser un
                café, un descuento o un servicio extra.
              </p>
            </details>
            <details>
              <summary>¿Ya puedo usar Repi en mi negocio?</summary>
              <p>
                Preparamos diseños para toda España. Ya puedes probar los sellos
                y el canje en el simulador y{" "}
                <a href="#contacto">pedir una demo personalizada</a>. El QR de
                portada es una animación y no emite tarjetas reales.
              </p>
            </details>
          </div>
        </section>
        <section id="contacto" className="sheet">
          <div>
            <h2>
              ¿Probamos
              <br />
              en tu{" "}
              <em>
                local<span>?</span>
              </em>
            </h2>
          </div>
          <div>
            <p>
              Trabajamos con negocios de toda España. Cuéntanos cómo se llama tu
              negocio y qué premio tienes en mente. Te enseñaremos cómo quedaría
              tu tarjeta.
            </p>
            <a
              className="button primary"
              id="mail"
              href={`mailto:${site.contactEmail}`}
            >
              Pedir demo por email{" "}
              <svg>
                <use href="#arrow" />
              </svg>
            </a>
            <a className="address" href={`mailto:${site.contactEmail}`}>
              {site.contactEmail}
            </a>
          </div>
        </section>
      </main>
      <footer>
        <a href="#inicio" className="brand" aria-label="Repi, inicio">
          <svg>
            <use href="#v" />
          </svg>
          Repi
        </a>
        <Link href="/panel" prefetch={false}>
          Entrar al panel
        </Link>
        <Link href="/panel/demo" prefetch={false}>
          Ver panel de prueba{" "}
          <svg>
            <use href="#arrow" />
          </svg>
        </Link>
        <a href="#inicio">
          Volver arriba{" "}
          <svg>
            <use href="#up" />
          </svg>
        </a>
      </footer>
      <LandingEffects />
    </div>
  );
}
