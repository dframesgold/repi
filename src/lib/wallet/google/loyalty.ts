// Tarjetas de Google Wallet (tipo "loyalty").
// Documentación: https://developers.google.com/wallet/retail/loyalty-cards
//
// Cómo se usa:
//   1. buildLoyaltyClass(): una "clase" por negocio (logo, color, nombre del programa).
//   2. buildLoyaltyObject(): un "objeto" por cliente (sus sellos y el QR que lee el escáner).
//   3. saveCard() en api.ts los crea o los actualiza en Google.
//   4. buildSaveUrl(): enlace "Guardar en Google Wallet" firmado con la cuenta de servicio.
//      Solo lleva los identificadores, para que el enlace sea corto.

import { createSign } from "node:crypto";

export type GoogleWalletBusiness = {
  issuerId: string;
  /** Identificador estable del negocio, p. ej. su slug. Solo letras, números, '.', '_' y '-'. */
  businessKey: string;
  businessName: string;
  programName: string;
  logoUrl: string;
  /** Color de fondo en formato #RRGGBB. */
  hexBackgroundColor: string;
};

export type GoogleWalletCard = {
  /** Número de serie de la tarjeta (cards.serial_number). */
  serialNumber: string;
  customerName: string;
  /** Lo que lleva el QR de la tarjeta (cards.secret_code). */
  qrValue: string;
  /** Texto de progreso, p. ej. "7/10" o "🎁 Premio disponible". */
  progressLabel: string;
  rewardText: string;
};

const SAFE_ID = /^[A-Za-z0-9._-]+$/;

function safeId(value: string, what: string): string {
  if (!SAFE_ID.test(value)) throw new Error(`${what} solo puede tener letras, números, '.', '_' o '-': ${value}`);
  return value;
}

export function classId(b: Pick<GoogleWalletBusiness, "issuerId" | "businessKey">): string {
  return `${safeId(b.issuerId, "issuerId")}.repi_${safeId(b.businessKey, "businessKey")}`;
}

export function objectId(issuerId: string, serialNumber: string): string {
  return `${safeId(issuerId, "issuerId")}.card_${safeId(serialNumber, "serialNumber")}`;
}

export function buildLoyaltyClass(b: GoogleWalletBusiness) {
  return {
    id: classId(b),
    issuerName: b.businessName,
    programName: b.programName,
    programLogo: {
      sourceUri: { uri: b.logoUrl },
      contentDescription: { defaultValue: { language: "es-ES", value: b.businessName } },
    },
    hexBackgroundColor: b.hexBackgroundColor,
    reviewStatus: "UNDER_REVIEW",
    countryCode: "ES",
  };
}

export function buildLoyaltyObject(b: GoogleWalletBusiness, card: GoogleWalletCard) {
  return {
    id: objectId(b.issuerId, card.serialNumber),
    classId: classId(b),
    state: "ACTIVE",
    accountId: card.serialNumber,
    accountName: card.customerName,
    loyaltyPoints: {
      label: "Sellos",
      balance: { string: card.progressLabel },
    },
    barcode: {
      type: "QR_CODE",
      value: card.qrValue,
      alternateText: card.serialNumber.slice(-6).toUpperCase(),
    },
    textModulesData: [{ id: "reward", header: "Premio", body: card.rewardText }],
  };
}

export type ServiceAccount = { client_email: string; private_key: string };

const base64url = (input: string | Buffer) => Buffer.from(input).toString("base64url");

/** Firma un JWT (RS256) con la clave de la cuenta de servicio. */
export function signJwt(serviceAccount: ServiceAccount, claims: object): string {
  const unsigned = `${base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${base64url(JSON.stringify(claims))}`;
  const signature = createSign("RSA-SHA256").update(unsigned).sign(serviceAccount.private_key);
  return `${unsigned}.${base64url(signature)}`;
}

/** Enlace "Guardar en Google Wallet" firmado. */
export function buildSaveUrl(
  serviceAccount: ServiceAccount,
  b: GoogleWalletBusiness,
  serialNumber: string,
  origins: string[],
): string {
  const claims = {
    iss: serviceAccount.client_email,
    aud: "google",
    typ: "savetowallet",
    iat: Math.floor(Date.now() / 1000),
    origins,
    payload: {
      loyaltyObjects: [{ id: objectId(b.issuerId, serialNumber), classId: classId(b) }],
    },
  };
  return `https://pay.google.com/gp/v/save/${signJwt(serviceAccount, claims)}`;
}

/** Lee la cuenta de servicio de GOOGLE_SERVICE_ACCOUNT_JSON_BASE64 (ver .env.example). */
export function serviceAccountFromEnv(env: Record<string, string | undefined> = process.env): ServiceAccount {
  const raw = env.GOOGLE_SERVICE_ACCOUNT_JSON_BASE64;
  if (!raw) throw new Error("Falta GOOGLE_SERVICE_ACCOUNT_JSON_BASE64");
  const json = JSON.parse(Buffer.from(raw, "base64").toString("utf8")) as Partial<ServiceAccount>;
  if (!json.client_email || !json.private_key) throw new Error("El JSON de la cuenta de servicio no es válido");
  return { client_email: json.client_email, private_key: json.private_key };
}
