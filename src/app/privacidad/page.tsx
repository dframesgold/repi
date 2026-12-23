import type { Metadata } from "next";
import { CustomerPage } from "@/components/customer-page";
import s from "@/components/customer.module.css";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacidad" };

// ⚠️ Borrador que describe lo que hace la app. Antes del primer piloto con clientes reales hay que
// completarlo con el titular (nombre, NIF y dirección) y revisarlo con un profesional (TODO.md, sección 2).
export default function PrivacyPage() {
  return (
    <CustomerPage>
      <h1>Privacidad de tu tarjeta</h1>
      <div className={s.text}>
        <h2>Quién usa tus datos</h2>
        <p>
          El negocio que te da la tarjeta es el responsable de tus datos. Repi ({site.url.replace("https://", "")}) los
          guarda por encargo del negocio para que la tarjeta funcione.
        </p>
        <h2>Qué guardamos</h2>
        <p>
          Tu nombre, el día y el mes de tu cumpleaños si nos los das, si aceptas recibir avisos, y tus sellos, premios y
          visitas. No pedimos tu teléfono, tu correo ni tu dirección.
        </p>
        <h2>Para qué</h2>
        <p>
          Para llevar la cuenta de tus sellos y premios. Solo te enviaremos avisos y ofertas si marcaste la casilla, que
          es opcional. Puedes quitarla cuando quieras desde la página de tu tarjeta.
        </p>
        <h2>Dónde</h2>
        <p>
          La base de datos está en Fráncfort, en la Unión Europea. Si guardas la tarjeta en Google Wallet, Google recibe
          tu nombre, tus sellos y el nombre del negocio. Si la guardas en Apple Wallet, le mandamos a Apple un aviso sin
          datos tuyos cada vez que cambia. Los avisos que aceptas recibir pasan por Google si usas Google Wallet.
        </p>
        <h2>Tus derechos</h2>
        <p>
          Puedes pedir ver, corregir o borrar tus datos en el propio negocio o escribiendo a{" "}
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>. También puedes reclamar ante la Agencia
          Española de Protección de Datos (aepd.es).
        </p>
      </div>
    </CustomerPage>
  );
}
