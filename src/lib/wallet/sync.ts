import { syncApple } from "./apple/repi";
import { syncGoogle } from "./google/repi";

/** Lleva los sellos nuevos a las tarjetas de los móviles. Si algo falla, el sello ya está guardado: solo se apunta. */
export async function syncWallets(code: string) {
  const results = await Promise.allSettled([syncApple(code), syncGoogle(code)]);
  for (const result of results) {
    if (result.status === "rejected") console.error("No se ha actualizado la tarjeta en Wallet", result.reason);
  }
}
