// Crea y actualiza las tarjetas en Google Wallet por su API REST.
// https://developers.google.com/wallet/reference/rest

import {
  buildLoyaltyClass,
  buildLoyaltyObject,
  objectId,
  signJwt,
  type GoogleWalletBusiness,
  type GoogleWalletCard,
  type ServiceAccount,
} from "./loyalty.ts";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API = "https://walletobjects.googleapis.com/walletobjects/v1";

let cached: { email: string; token: string; expiresAt: number } | undefined;

async function accessToken(sa: ServiceAccount): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (cached && cached.email === sa.client_email && cached.expiresAt > now + 60) return cached.token;
  const assertion = signJwt(sa, {
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/wallet_object.issuer",
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  });
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  if (!response.ok) throw new Error(`Google no ha dado acceso (${response.status})`);
  const body = (await response.json()) as { access_token: string; expires_in: number };
  cached = { email: sa.client_email, token: body.access_token, expiresAt: now + body.expires_in };
  return body.access_token;
}

async function call(sa: ServiceAccount, method: "PATCH" | "POST", path: string, body: object) {
  return fetch(`${API}/${path}`, {
    method,
    headers: { Authorization: `Bearer ${await accessToken(sa)}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function check(response: Response, what: string) {
  if (!response.ok) throw new Error(`Google Wallet, ${what}: ${response.status} ${(await response.text()).slice(0, 300)}`);
}

/** Actualiza el recurso y, si todavía no existe, lo crea. */
async function upsert(sa: ServiceAccount, kind: "loyaltyClass" | "loyaltyObject", body: { id: string }) {
  let response = await call(sa, "PATCH", `${kind}/${body.id}`, body);
  if (response.status === 404) {
    response = await call(sa, "POST", kind, body);
    // Otra petición lo ha creado a la vez.
    if (response.status === 409) response = await call(sa, "PATCH", `${kind}/${body.id}`, body);
  }
  await check(response, kind);
}

/** Deja preparadas en Google la clase del negocio y la tarjeta del cliente. */
export async function saveCard(sa: ServiceAccount, business: GoogleWalletBusiness, card: GoogleWalletCard) {
  await upsert(sa, "loyaltyClass", buildLoyaltyClass(business));
  await upsert(sa, "loyaltyObject", buildLoyaltyObject(business, card));
}

/** Cambia los sellos. Devuelve false si el cliente no tiene la tarjeta en Google Wallet. */
export async function updateCard(sa: ServiceAccount, business: GoogleWalletBusiness, card: GoogleWalletCard) {
  const response = await call(
    sa,
    "PATCH",
    `loyaltyObject/${objectId(business.issuerId, card.serialNumber)}`,
    buildLoyaltyObject(business, card),
  );
  if (response.status === 404) return false;
  await check(response, "loyaltyObject");
  return true;
}

/** Enseña un aviso en el móvil. Google admite 3 al día por tarjeta. Devuelve false si no tiene la tarjeta. */
export async function notifyCard(
  sa: ServiceAccount,
  issuerId: string,
  serialNumber: string,
  message: { id: string; header: string; body: string },
) {
  const response = await call(sa, "POST", `loyaltyObject/${objectId(issuerId, serialNumber)}/addMessage`, {
    message: { ...message, messageType: "TEXT_AND_NOTIFY" },
  });
  if (response.status === 404) return false;
  await check(response, "addMessage");
  return true;
}
