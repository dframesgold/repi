import { DbError } from "@/lib/db";

/** Token que manda el iPhone: "Authorization: ApplePass <token>". */
export function passToken(request: Request): string {
  return /^ApplePass (\S+)$/.exec(request.headers.get("authorization") ?? "")?.[1] ?? "";
}

export const isOurPass = (passType: string) => passType === process.env.APPLE_PASS_TYPE_ID;

/** 401 si el token no vale y 500 si falla otra cosa, para que el iPhone lo vuelva a intentar. */
export function errorResponse(error: unknown) {
  if (error instanceof DbError && error.message === "forbidden") return new Response(null, { status: 401 });
  if (error instanceof DbError && ["invalid_device", "too_many"].includes(error.message)) return new Response(null, { status: 400 });
  console.error("Servicio de Apple Wallet", error);
  return new Response(null, { status: 500 });
}
