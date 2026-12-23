// Une los datos de Repi con Google Wallet. Solo para el servidor: usa la cuenta de servicio.

import { rpc, type CardInfo } from "@/lib/db";
import { site } from "@/lib/site";
import { progressLabel } from "@/lib/stamps/rules";
import { notifyCard, saveCard, updateCard } from "./api";
import { buildSaveUrl, serviceAccountFromEnv, type GoogleWalletBusiness, type GoogleWalletCard } from "./loyalty";

export function googleReady() {
  return Boolean(process.env.GOOGLE_WALLET_ISSUER_ID && process.env.GOOGLE_SERVICE_ACCOUNT_JSON_BASE64);
}

function convert(code: string, info: CardInfo): [GoogleWalletBusiness, GoogleWalletCard] {
  const { shop } = info;
  return [
    {
      issuerId: process.env.GOOGLE_WALLET_ISSUER_ID!,
      businessKey: shop.slug,
      businessName: shop.name,
      programName: "Tarjeta de sellos",
      // Google descarga el logo desde fuera, así que tiene que ser la web publicada.
      logoUrl: `${site.url}/repi-wallet.png`,
      hexBackgroundColor: shop.color,
    },
    {
      serialNumber: info.serial,
      customerName: info.name,
      qrValue: code,
      progressLabel: progressLabel(
        { stamps: info.stamps, rewardsAvailable: info.rewards, lastStampAt: null },
        { stampsForReward: shop.goal, minMinutesBetweenStamps: 0 },
      ),
      rewardText: shop.reward,
    },
  ];
}

/** Prepara la tarjeta en Google y devuelve el enlace para guardarla. null si el código no existe. */
export async function googleSaveUrl(code: string): Promise<string | null> {
  const info = await rpc<CardInfo | null>("card_info", { code });
  if (!info) return null;
  const sa = serviceAccountFromEnv();
  const [business, card] = convert(code, info);
  await saveCard(sa, business, card);
  // Para saber a quién se le puede avisar. Si falla, la tarjeta funciona igual.
  await rpc("google_saved", { code }).catch((error) => console.error("No se ha apuntado la tarjeta de Google", error));
  return buildSaveUrl(sa, business, card.serialNumber, [site.url]);
}

/** Lleva los sellos nuevos a la tarjeta del móvil. */
export async function syncGoogle(code: string) {
  if (!googleReady()) return;
  const info = await rpc<CardInfo | null>("card_info", { code });
  if (info) await updateCard(serviceAccountFromEnv(), ...convert(code, info));
}

/** Manda un aviso a la tarjeta de Google. Devuelve si la tiene. */
export async function notifyGoogle(code: string, message: { id: string; header: string; body: string }) {
  if (!googleReady()) return false;
  const info = await rpc<CardInfo | null>("card_info", { code });
  return info ? notifyCard(serviceAccountFromEnv(), process.env.GOOGLE_WALLET_ISSUER_ID!, info.serial, message) : false;
}
