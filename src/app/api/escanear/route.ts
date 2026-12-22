import { after } from "next/server";
import { DbError, rpc, type ScannedCard } from "@/lib/db";
import { syncGoogle } from "@/lib/wallet/google/repi";

// Lo llama el escáner del empleado. Pasa por el servidor para actualizar después la tarjeta de Wallet.
//   scan    lee la tarjeta y, si no tiene premios pendientes, la sella directamente;
//   stamp   suma un sello;
//   redeem  canjea un premio.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { token, code, action, version } = body ?? {};
  if (typeof token !== "string" || typeof code !== "string" || !["scan", "stamp", "redeem"].includes(action))
    return Response.json({ error: "invalid_action" }, { status: 400 });

  try {
    if (action === "scan") {
      const card = await rpc<ScannedCard>("scan_card", { token, code, action: "read" });
      if (card.rewards > 0 || !card.canStamp) return Response.json({ card, done: null });
    }
    const done = action === "redeem" ? "redeem" : "stamp";
    const card = await rpc<ScannedCard>("scan_card", {
      token,
      code,
      action: done,
      version: typeof version === "string" ? version : null,
    });
    after(() => syncGoogle(code));
    return Response.json({ card, done });
  } catch (error) {
    const reason = error instanceof DbError ? error.message : "unavailable";
    return Response.json({ error: reason }, { status: 409 });
  }
}
