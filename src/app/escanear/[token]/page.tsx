import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { CustomerPage, Loading, Message } from "@/components/customer-page";
import { rpc, type ScannerInfo } from "@/lib/db";
import Scanner from "./scanner";

export const metadata: Metadata = {
  title: "Escáner",
  // El enlace del escáner es secreto: que no salga en buscadores.
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

// Escáner del empleado (en producción irá en app.somosrepi.com/escanear/{token}).
export default function ScannerPage({ params }: PageProps<"/escanear/[token]">) {
  return (
    <Suspense fallback={<Loading />}>
      {params.then(({ token }) => (
        <Open token={token} />
      ))}
    </Suspense>
  );
}

async function Open({ token }: { token: string }) {
  await connection();
  let info: ScannerInfo | null;
  try {
    info = await rpc<ScannerInfo | null>("scan_info", { token });
  } catch {
    return <Message title="Vuelve a intentarlo">No hemos podido abrir el escáner. Recarga la página en un momento.</Message>;
  }
  if (!info) return <Message title="Este enlace ya no funciona">Pide uno nuevo a la persona responsable del negocio.</Message>;
  return (
    <CustomerPage>
      <Scanner token={token} info={info} />
    </CustomerPage>
  );
}
