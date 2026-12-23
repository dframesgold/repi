// Llamadas a las funciones públicas de Supabase (alta, tarjeta y escáner).
// Vale para el servidor y el navegador. No usa ninguna clave secreta:
// ver supabase/migrations/20261222000000_alta_y_escaner.sql.

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const dbReady = Boolean(url && key);

/** Error con el código que devuelve la base de datos ("too_soon", "not_found"…). */
export class DbError extends Error {}

export async function rpc<T>(name: string, args: Record<string, unknown>, session?: string): Promise<T> {
  return request<T>(name, args, key, session);
}

/** Igual que rpc, con la clave que se le pase. db-admin.ts la usa con la clave secreta. */
export async function request<T>(name: string, args: Record<string, unknown>, apikey?: string, bearer?: string): Promise<T> {
  if (!url || !apikey) throw new DbError("not_configured");
  const response = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      apikey,
      "Content-Type": "application/json",
      ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  // Las funciones que no devuelven nada responden sin cuerpo.
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new DbError(typeof body?.message === "string" ? body.message : "unavailable");
  return body as T;
}

export type ShopCard = { name: string; color: string; icon: number; goal: number; reward: string };
export type CardInfo = {
  shop: ShopCard & { slug: string };
  serial: string;
  name: string;
  stamps: number;
  rewards: number;
  /** Si acepta avisos. */
  consent?: boolean;
};
/** CardInfo con lo que necesita la tarjeta de Apple. */
export type AppleCardInfo = CardInfo & { code: string; token: string; updated: string; message?: string | null };
export type ScannerInfo = { shop: string; staff: string; color: string; goal: number; reward: string };
export type ScannedCard = {
  name: string;
  stamps: number;
  rewards: number;
  goal: number;
  reward: string;
  version: string;
  unlocked: boolean;
  canStamp: boolean;
};
