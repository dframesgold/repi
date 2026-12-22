// Llamadas con la clave secreta de Supabase, que se salta la seguridad por filas. Solo para tareas del servidor.
import { request } from "./db";

const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const adminReady = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && secret);

export function adminRpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  // Las claves antiguas (eyJ…) también van en Authorization. Las nuevas (sb_secret_…), solo en apikey.
  return request<T>(name, args, secret, secret?.startsWith("eyJ") ? secret : undefined);
}
