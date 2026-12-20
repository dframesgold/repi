// Dibujo de un móvil con una tarjeta de sellos en el Wallet, para la portada.
// Es solo una ilustración: no es la tarjeta real.

const STAMPS_TOTAL = 10;
const STAMPS_DONE = 7;

// Patrón fijo para que el "QR" de la ilustración parezca un código
// (con los tres cuadrados de las esquinas de un QR de verdad).
const QR_PATTERN = [
  "11101010111",
  "10100110101",
  "11101100111",
  "00010101000",
  "10110011010",
  "01001101101",
  "11010110011",
  "00001011000",
  "11101101010",
  "10110010110",
  "11101011011",
];

export function WalletCardMock() {
  return (
    <div className="relative mx-auto w-[280px] sm:w-[300px]">
      {/* Notificación */}
      <div className="absolute -top-6 left-1/2 z-10 w-[270px] -translate-x-1/2 rounded-2xl bg-white/95 p-3 shadow-xl ring-1 ring-black/5 sm:-left-16 sm:translate-x-0">
        <div className="flex items-center gap-2 text-[11px] text-zinc-500">
          <span className="grid size-5 place-items-center rounded-md bg-stamp text-[10px] font-bold text-white">
            CL
          </span>
          <span className="font-medium text-zinc-700">Café Lucía</span>
          <span className="ml-auto">ahora</span>
        </div>
        <p className="mt-1 text-sm leading-snug text-ink">
          ¡Te faltan 3 sellos para tu café gratis! ☕
        </p>
      </div>

      {/* Móvil */}
      <div className="rounded-[2.75rem] border-[10px] border-ink bg-zinc-100 p-3 pt-16 shadow-2xl">

        {/* Tarjeta */}
        <div className="rounded-2xl bg-stamp p-4 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold">Café Lucía</span>
            <span className="text-[11px] uppercase tracking-wide text-white/80">
              Sellos
            </span>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xs text-white/80">Hola, Marta</span>
            <span className="text-2xl font-bold">
              {STAMPS_DONE}/{STAMPS_TOTAL}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {Array.from({ length: STAMPS_TOTAL }, (_, i) => (
              <span
                key={i}
                className={
                  i < STAMPS_DONE
                    ? "grid aspect-square place-items-center rounded-full bg-white text-sm text-stamp"
                    : "aspect-square rounded-full border-2 border-dashed border-white/60"
                }
              >
                {i < STAMPS_DONE ? "☕" : null}
              </span>
            ))}
          </div>

          <p className="mt-4 text-xs text-white/85">
            Premio: <span className="font-semibold text-white">un café gratis</span>
          </p>

          <div className="mt-4 flex justify-center rounded-xl bg-white p-3">
            <div className="grid grid-cols-11" aria-hidden="true">
              {QR_PATTERN.flatMap((row, r) =>
                row.split("").map((cell, c) => (
                  <span
                    key={`${r}-${c}`}
                    className={`size-[9px] ${cell === "1" ? "bg-ink" : "bg-white"}`}
                  />
                )),
              )}
            </div>
          </div>
        </div>

        <div className="mx-auto mt-4 h-1 w-24 rounded-full bg-zinc-300" />
      </div>
    </div>
  );
}
