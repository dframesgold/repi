// Une los datos de Repi con Google Wallet. Solo para el servidor: usa la cuenta de servicio.

import { rpc, type CardInfo } from "@/lib/db";
import { site } from "@/lib/site";
import { progressLabel } from "@/lib/stamps/rules";
import { saveCard, updateCard } from "./api";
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
  return buildSaveUrl(sa, business, card.serialNumber, [site.url]);
}

/** Lleva los sellos nuevos a la tarjeta del móvil. Si falla, el sello ya está guardado: solo se apunta. */
export async function syncGoogle(code: string) {
  if (!googleReady()) return;
  try {
    const info = await rpc<CardInfo | null>("card_info", { code });
    if (info) await updateCard(serviceAccountFromEnv(), ...convert(code, info));
  } catch (error) {
    console.error("No se ha actualizado la tarjeta de Google Wallet", error);
  }
}
