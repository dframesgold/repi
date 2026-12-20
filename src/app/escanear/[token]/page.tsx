import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Escáner",
  // El enlace del escáner es secreto: que no salga en buscadores.
  robots: { index: false, follow: false },
};

// Escáner del empleado (en producción irá en app.somosrepi.com/escanear/{token}).
// Abrirá la cámara, leerá la tarjeta del cliente y sumará el sello.
export default function ScannerPage({ params }: PageProps<"/escanear/[token]">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <h1 className="text-3xl font-bold">Escáner</h1>
      <Suspense fallback={<p className="text-zinc-500">Cargando…</p>}>
        {params.then(({ token }) => (
          <ScannerPlaceholder token={token} />
        ))}
      </Suspense>
    </main>
  );
}

function ScannerPlaceholder({ token }: { token: string }) {
  return (
    <p className="text-zinc-500">
      Escáner del enlace <code>{token.slice(0, 6)}…</code>. En construcción.
    </p>
  );
}
