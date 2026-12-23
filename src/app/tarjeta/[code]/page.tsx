import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import QRCode from "qrcode";
import { Pass } from "@/app/panel/pass";
import { CustomerPage, Loading, Message } from "@/components/customer-page";
import s from "@/components/customer.module.css";
import { rpc, type CardInfo } from "@/lib/db";
import { appleReady } from "@/lib/wallet/apple/repi";
import { googleReady } from "@/lib/wallet/google/repi";
import Consent from "./consent";
import Refresh from "./refresh";

export const metadata: Metadata = {
  title: "Tu tarjeta",
  // La dirección lleva el código secreto de la tarjeta.
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

// Tarjeta web del cliente. Funciona en cualquier móvil, tenga Wallet o no.
export default function CardPage({ params, searchParams }: PageProps<"/tarjeta/[code]">) {
  return (
    <Suspense fallback={<Loading />}>
      {Promise.all([params, searchParams]).then(([{ code }, { wallet }]) => (
        <Card code={code} walletError={wallet === "error"} />
      ))}
    </Suspense>
  );
}

async function Card({ code, walletError }: { code: string; walletError: boolean }) {
  await connection();
  let card: CardInfo | null;
  try {
    card = await rpc<CardInfo | null>("card_info", { code });
  } catch {
    return <Message title="Vuelve a intentarlo">No hemos podido abrir tu tarjeta. Recarga la página en un momento.</Message>;
  }
  if (!card) return <Message title="No encontramos esta tarjeta">Pide el QR en el mostrador para conseguir una nueva.</Message>;

  const agent = (await headers()).get("user-agent") ?? "";
  const android = /android/i.test(agent);
  const iphone = /iphone|ipad/i.test(agent);
  const { shop } = card;
  const left = shop.goal - card.stamps;
  const qr = await QRCode.toString(code, { type: "svg", margin: 0, errorCorrectionLevel: "M" });
  return (
    <CustomerPage>
      <Refresh />
      <h1>Hola, {card.name}</h1>
      {card.rewards > 0 && (
        <p className={s.prize}>
          🎁 {card.rewards === 1 ? "Tienes un premio" : `Tienes ${card.rewards} premios`}: {shop.reward}. Enséñalo en el
          mostrador.
        </p>
      )}
      <Pass program={shop} progress={card.stamps} />
      <p>
        Te {left === 1 ? "falta 1 sello" : `faltan ${left} sellos`} para: <strong>{shop.reward}</strong>
      </p>
      <div className={s.qr}>
        {/* eslint-disable-next-line @next/next/no-img-element -- QR generado en el servidor */}
        <img src={`data:image/svg+xml;utf8,${encodeURIComponent(qr)}`} alt="Código QR de tu tarjeta" />
        <p className={s.muted}>Enséñalo al pagar para sumar tu sello</p>
      </div>
      {walletError && (
        <p role="alert" className={s.alert}>
          No hemos podido preparar la tarjeta para Wallet. Tu tarjeta sigue funcionando desde esta página.
        </p>
      )}
      {/* iPadOS se presenta como Mac, así que en Mac enseñamos los dos. */}
      {appleReady() && !android && (
        <a className={`${s.button} ${s.dark}`} href={`/api/wallet/apple/${code}`}>
          Añadir a Apple Wallet
        </a>
      )}
      {googleReady() && !iphone && (
        <a className={`${s.button} ${s.dark}`} href={`/api/wallet/google/${code}`}>
          Guardar en Google Wallet
        </a>
      )}
      {card.consent !== undefined && <Consent code={code} shop={shop.name} initial={card.consent} />}
      <p className={s.muted}>
        Para tenerla a mano, pulsa Compartir (iPhone) o el menú ⋮ (Android) y elige «Añadir a pantalla de inicio». No
        compartas este enlace: es tu tarjeta.
      </p>
    </CustomerPage>
  );
}
