import { googleReady, googleSaveUrl } from "@/lib/wallet/google/repi";

// Botón "Guardar en Google Wallet" de la tarjeta web.
export async function GET(request: Request, { params }: RouteContext<"/api/wallet/google/[code]">) {
  const { code } = await params;
  const back = new URL(`/tarjeta/${encodeURIComponent(code)}?wallet=error`, request.url);
  if (!googleReady()) return Response.redirect(back, 303);
  try {
    const url = await googleSaveUrl(code);
    return url ? Response.redirect(url, 303) : new Response("Tarjeta no encontrada", { status: 404 });
  } catch (error) {
    console.error("No se ha podido preparar la tarjeta de Google Wallet", error);
    return Response.redirect(back, 303);
  }
}
