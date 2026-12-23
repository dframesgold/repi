import { createHash, timingSafeEqual } from "node:crypto";
import { adminReady, adminRpc } from "@/lib/db-admin";
import { notifyWallets } from "@/lib/wallet/sync";

// Tarea diaria (vercel.json): avisa a los clientes que llevan tiempo sin venir.
// Vercel manda CRON_SECRET en la cabecera Authorization.
export const maxDuration = 300;

type Reminder = { message: string; card: string; code: string; shop: string; text: string };

const batch = 100;
const parallel = 10;
const timeLimit = 200_000;

function allowed(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const hash = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(hash(request.headers.get("authorization") ?? ""), hash(`Bearer ${secret}`));
}

export async function GET(request: Request) {
  if (!allowed(request)) return new Response(null, { status: 401 });
  if (!adminReady) return Response.json({ error: "Falta SUPABASE_SERVICE_ROLE_KEY" }, { status: 503 });

  const start = Date.now();
  const failed: Reminder[] = [];
  let sent = 0;
  let unreachable = 0;
  let reminders: Reminder[];
  do {
    reminders = await adminRpc<Reminder[]>("reminders_claim", { batch });
    for (let i = 0; i < reminders.length; i += parallel) {
      await Promise.all(
        reminders.slice(i, i + parallel).map(async (item) => {
          try {
            const arrived = await notifyWallets(item.code, { id: item.message, header: item.shop, body: item.text });
            if (arrived) sent++;
            else unreachable++;
          } catch (error) {
            console.error("No se ha enviado un aviso", error);
            failed.push(item);
          }
        }),
      );
    }
  } while (reminders.length === batch && Date.now() - start < timeLimit);

  // Al final, para que no vuelvan a salir en esta misma tanda. Se reintentan mañana.
  for (const { message, card } of failed) await adminRpc("reminders_undo", { message, card });
  return Response.json({ sent, unreachable, failed: failed.length });
}
