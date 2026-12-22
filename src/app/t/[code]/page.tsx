import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { CustomerPage, Loading, Message } from "@/components/customer-page";
import { rpc, type ShopCard } from "@/lib/db";
import JoinForm from "./join-form";

export const metadata: Metadata = { title: "Consigue tu tarjeta" };

// Página de alta del cliente final. La abre el QR impreso en el mostrador.
// ⚠️ La dirección somosrepi.com/t/{código} no se puede cambiar nunca
// (ver docs/ARQUITECTURA.md, sección 5).
export default function JoinPage({ params }: PageProps<"/t/[code]">) {
  return (
    <Suspense fallback={<Loading />}>
      {params.then(({ code }) => (
        <Join slug={code} />
      ))}
    </Suspense>
  );
}

async function Join({ slug }: { slug: string }) {
  await connection();
  let shop: ShopCard | null;
  try {
    shop = await rpc<ShopCard | null>("join_info", { shop: slug });
  } catch {
    return <Message title="Vuelve a intentarlo">No hemos podido abrir la tarjeta. Recarga la página en un momento.</Message>;
  }
  if (!shop) return <Message title="Este QR no funciona">No encontramos ningún negocio con este código. Pregunta en el mostrador.</Message>;
  return (
    <CustomerPage>
      <JoinForm slug={slug} shop={shop} />
    </CustomerPage>
  );
}
