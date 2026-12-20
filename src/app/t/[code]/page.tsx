import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Consigue tu tarjeta" };

// Página de alta del cliente final. La abre el QR impreso en el mostrador.
// ⚠️ La dirección somosrepi.com/t/{código} no se puede cambiar nunca
// (ver docs/ARQUITECTURA.md, sección 5).
export default function JoinPage({ params }: PageProps<"/t/[code]">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <h1 className="text-3xl font-bold">Tu tarjeta de sellos</h1>
      <Suspense fallback={<p className="text-zinc-500">Cargando…</p>}>
        {params.then(({ code }) => (
          <JoinPlaceholder code={code} />
        ))}
      </Suspense>
    </main>
  );
}

function JoinPlaceholder({ code }: { code: string }) {
  return (
    <p className="text-zinc-500">
      Aquí te apuntarás a la tarjeta del negocio <strong>{code}</strong> y la
      añadirás a Apple Wallet o Google Wallet. En construcción.
    </p>
  );
}
