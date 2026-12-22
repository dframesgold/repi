import { rpc } from "@/lib/db";
import { errorResponse, isOurPass, passToken } from "@/lib/wallet/apple/auth";

type Context = RouteContext<"/api/apple/v1/devices/[device]/registrations/[passType]/[serial]">;

// Un iPhone ha añadido la tarjeta y quiere que le avisemos de los cambios.
export async function POST(request: Request, { params }: Context) {
  const { device, passType, serial } = await params;
  if (!isOurPass(passType)) return new Response(null, { status: 404 });
  const body = await request.json().catch(() => null);
  try {
    const created = await rpc<boolean>("apple_register", {
      serial,
      token: passToken(request),
      device,
      push: String(body?.pushToken ?? ""),
    });
    return new Response(null, { status: created ? 201 : 200 });
  } catch (error) {
    return errorResponse(error);
  }
}

// Ha quitado la tarjeta.
export async function DELETE(request: Request, { params }: Context) {
  const { device, passType, serial } = await params;
  if (!isOurPass(passType)) return new Response(null, { status: 404 });
  try {
    await rpc("apple_unregister", { serial, token: passToken(request), device });
    return new Response(null, { status: 200 });
  } catch (error) {
    return errorResponse(error);
  }
}
