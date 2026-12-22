import { syncApple } from "./apple/repi";
import { notifyGoogle, syncGoogle } from "./google/repi";

/** Lleva los sellos nuevos a las tarjetas de los móviles. Si algo falla, el sello ya está guardado: solo se apunta. */
export async function syncWallets(code: string) {
  const results = await Promise.allSettled([syncApple(code), syncGoogle(code)]);
  for (const result of results) {
    if (result.status === "rejected") console.error("No se ha actualizado la tarjeta en Wallet", result.reason);
  }
}

/**
 * Manda un aviso a los móviles del cliente. En Apple el texto ya va dentro de la tarjeta: basta con decirle
 * que la pida. Solo falla si no ha llegado a ninguno y alguno ha dado error.
 */
export async function notifyWallets(code: string, message: { id: string; header: string; body: string }) {
  const results = await Promise.allSettled([syncApple(code), notifyGoogle(code, message)]);
  if (results.some((result) => result.status === "fulfilled" && result.value)) return true;
  const failed = results.find((result) => result.status === "rejected");
  if (failed) throw failed.reason;
  return false;
}
