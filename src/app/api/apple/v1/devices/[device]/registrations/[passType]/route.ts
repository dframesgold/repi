import { rpc } from "@/lib/db";
import { errorResponse, isOurPass } from "@/lib/wallet/apple/auth";

// Tras un aviso, el iPhone pregunta qué tarjetas suyas han cambiado.
export async function GET(request: Request, { params }: RouteContext<"/api/apple/v1/devices/[device]/registrations/[passType]">) {
  const { device, passType } = await params;
  if (!isOurPass(passType)) return new Response(null, { status: 404 });
  const since = new URL(request.url).searchParams.get("passesUpdatedSince");
  try {
    const changed = await rpc<{ serials: string[]; updated: string } | null>("apple_changed", {
      device,
      // El iPhone devuelve tal cual el lastUpdated que le dimos. Si llega estropeado, le mandamos todas.
      since: since && !Number.isNaN(Date.parse(since)) ? since : null,
    });
    if (!changed) return new Response(null, { status: 204 });
    return Response.json({ serialNumbers: changed.serials, lastUpdated: changed.updated });
  } catch (error) {
    return errorResponse(error);
  }
}
