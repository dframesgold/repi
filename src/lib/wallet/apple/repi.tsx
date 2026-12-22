// Une los datos de Repi con Apple Wallet. Solo para el servidor: usa el certificado.

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { rpc, type AppleCardInfo, type ShopCard } from "@/lib/db";
import { site } from "@/lib/site";
import { progressLabel } from "@/lib/stamps/rules";
import { buildPassJson } from "./pass-json";
import { certificatesFromEnv, signPass } from "./pkpass";
import { pushUpdate } from "./push";

export function appleReady() {
  const env = process.env;
  return Boolean(
    env.APPLE_TEAM_ID &&
      env.APPLE_PASS_TYPE_ID &&
      env.APPLE_PASS_CERT_PEM_BASE64 &&
      env.APPLE_PASS_KEY_PEM_BASE64 &&
      env.APPLE_WWDR_CERT_PEM_BASE64,
  );
}

/** Imagen de los sellos (strip.png). Apple la pide a 375 × 144 puntos, al doble y al triple. */
async function stampsImage(shop: ShopCard, stamps: number, scale: number): Promise<Buffer> {
  const perRow = shop.goal > 6 ? Math.ceil(shop.goal / 2) : shop.goal;
  const rows = [];
  for (let i = 0; i < shop.goal; i += perRow) rows.push(Array.from({ length: Math.min(perRow, shop.goal - i) }, (_, j) => i + j));
  const size = (rows.length > 1 ? 50 : 54) * scale;
  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 10 * scale,
          background: shop.color,
        }}
      >
        {rows.map((row) => (
          <div key={row[0]} style={{ display: "flex", gap: 9 * scale }}>
            {row.map((i) => (
              <div
                key={i}
                style={{
                  width: size,
                  height: size,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: size,
                  border: `${2 * scale}px solid rgba(255,255,255,${i < stamps ? 1 : 0.6})`,
                  background: i < stamps ? "#fff" : "transparent",
                }}
              >
                {i < stamps ? (
                  <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke={shop.color} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 12.5 9.5 18 20 6.5" />
                  </svg>
                ) : i === shop.goal - 1 ? (
                  <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8S10 3 7.5 3a2.5 2.5 0 0 0 0 5zM12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5z" />
                  </svg>
                ) : null}
              </div>
            ))}
          </div>
        ))}
      </div>
    ),
    { width: 375 * scale, height: 144 * scale },
  );
  return Buffer.from(await image.arrayBuffer());
}

export async function buildApplePass(info: AppleCardInfo): Promise<Buffer> {
  const { shop } = info;
  const file = (name: string) => readFile(join(process.cwd(), "src/lib/wallet/apple/images", name));
  const [icon, icon2, icon3, strip, strip2, strip3] = await Promise.all([
    file("icon.png"),
    file("icon@2x.png"),
    file("icon@3x.png"),
    stampsImage(shop, info.stamps, 1),
    stampsImage(shop, info.stamps, 2),
    stampsImage(shop, info.stamps, 3),
  ]);
  const json = buildPassJson(
    {
      teamId: process.env.APPLE_TEAM_ID!,
      passTypeId: process.env.APPLE_PASS_TYPE_ID!,
      // ⚠️ Va dentro de cada tarjeta instalada: no se puede cambiar nunca.
      webServiceURL: `${process.env.NEXT_PUBLIC_APP_URL || site.appUrl}/api/apple`,
    },
    {
      serialNumber: info.serial,
      authToken: info.token,
      businessName: shop.name,
      primaryColor: shop.color,
      customerName: info.name,
      qrValue: info.code,
      progressLabel: progressLabel(
        { stamps: info.stamps, rewardsAvailable: info.rewards, lastStampAt: null },
        { stampsForReward: shop.goal, minMinutesBetweenStamps: 0 },
      ),
      rewardText: shop.reward,
      latestMessage: info.message ?? undefined,
    },
  );
  return signPass(
    json,
    {
      "icon.png": icon,
      "icon@2x.png": icon2,
      "icon@3x.png": icon3,
      "strip.png": strip,
      "strip@2x.png": strip2,
      "strip@3x.png": strip3,
    },
    certificatesFromEnv(),
  );
}

export function passResponse(pass: Buffer, updated: string) {
  return new Response(new Uint8Array(pass), {
    headers: {
      "Content-Type": "application/vnd.apple.pkpass",
      "Content-Disposition": 'attachment; filename="repi.pkpass"',
      "Last-Modified": new Date(updated).toUTCString(),
      "Cache-Control": "no-store",
    },
  });
}

/** Avisa a los iPhones que tienen la tarjeta para que pidan la nueva. Devuelve a cuántos ha llegado. */
export async function syncApple(code: string) {
  if (!appleReady()) return 0;
  const tokens = await rpc<string[]>("apple_push_tokens", { code });
  return pushUpdate(tokens, process.env.APPLE_PASS_TYPE_ID!, certificatesFromEnv());
}
