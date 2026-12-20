import type { Metadata } from "next";

export const metadata: Metadata = { title: "Panel" };

// Panel del negocio (en producción irá en app.somosrepi.com).
// Aquí el dueño diseñará su tarjeta, descargará el cartel y verá sus estadísticas.
export default function PanelPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <h1 className="text-3xl font-bold">Panel del negocio</h1>
      <p className="text-zinc-500">En construcción.</p>
    </main>
  );
}
