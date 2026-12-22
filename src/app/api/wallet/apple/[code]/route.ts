import { rpc, type AppleCardInfo } from "@/lib/db";
import { appleReady, buildApplePass, passResponse } from "@/lib/wallet/apple/repi";

// Botón "Añadir a Apple Wallet" de la tarjeta web.
export async function GET(request: Request, { params }: RouteContext<"/api/wallet/apple/[code]">) {
  const { code } = await params;
  const back = new URL(`/tarjeta/${encodeURIComponent(code)}?wallet=error`, request.url);
  if (!appleReady()) return Response.redirect(back, 303);
  try {
    const info = await rpc<AppleCardInfo | null>("apple_card", { code });
    if (!info) return new Response("Tarjeta no encontrada", { status: 404 });
    return passResponse(await buildApplePass(info), info.updated);
  } catch (error) {
    console.error("No se ha podido preparar la tarjeta de Apple Wallet", error);
    return Response.redirect(back, 303);
  }
}
