// Web pública (somosrepi.com). De momento, una portada provisional.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <h1 className="text-5xl font-bold tracking-tight">Repi</h1>
      <p className="max-w-md text-xl">
        La tarjeta de sellos de tu negocio, en el móvil de tus clientes.
      </p>
      <p className="text-zinc-500">
        Apple Wallet y Google Wallet. Sin app. Sin papel.
      </p>
      <p className="rounded-full bg-zinc-100 px-4 py-2 text-sm text-zinc-600">
        Muy pronto en Madrid
      </p>
    </main>
  );
}
