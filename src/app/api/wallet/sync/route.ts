import { after } from "next/server";
import { rpc } from "@/lib/db";
import { syncWallets } from "@/lib/wallet/sync";

// Lo llama el panel después de sellar o canjear a mano, con la sesión del negocio.
export async function POST(request: Request) {
  const session = /^Bearer (\S+)$/.exec(request.headers.get("authorization") ?? "")?.[1];
  const body = await request.json().catch(() => null);
  if (!session || typeof body?.shop !== "string" || typeof body?.card !== "string") return new Response(null, { status: 400 });
  try {
    const code = await rpc<string | null>("panel_card_code", { target: body.shop, card: body.card }, session);
    if (!code) return new Response(null, { status: 404 });
    after(() => syncWallets(code));
    return new Response(null, { status: 202 });
  } catch {
    return new Response(null, { status: 403 });
  }
}
