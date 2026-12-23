import { rpc, type AppleCardInfo } from "@/lib/db";
import { errorResponse, isOurPass, passToken } from "@/lib/wallet/apple/auth";
import { appleReady, buildApplePass, passResponse } from "@/lib/wallet/apple/repi";

// El iPhone pide la versión nueva de una tarjeta.
export async function GET(request: Request, { params }: RouteContext<"/api/apple/v1/passes/[passType]/[serial]">) {
  const { passType, serial } = await params;
  if (!appleReady() || !isOurPass(passType)) return new Response(null, { status: 404 });
  try {
    const info = await rpc<AppleCardInfo | null>("apple_card_by_serial", { serial, token: passToken(request) });
    if (!info) return new Response(null, { status: 401 });
    return passResponse(await buildApplePass(info), info.updated);
  } catch (error) {
    return errorResponse(error);
  }
}
