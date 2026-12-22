// Firma la tarjeta (.pkpass) con el certificado del Pass Type ID.

import { PKPass } from "passkit-generator";

export type AppleCertificates = {
  wwdr: Buffer;
  signerCert: Buffer;
  signerKey: Buffer;
  signerKeyPassphrase?: string;
};

const names = {
  wwdr: "APPLE_WWDR_CERT_PEM_BASE64",
  signerCert: "APPLE_PASS_CERT_PEM_BASE64",
  signerKey: "APPLE_PASS_KEY_PEM_BASE64",
} as const;

/** Lee los certificados de las variables de entorno (ver .env.example). */
export function certificatesFromEnv(env: Record<string, string | undefined> = process.env): AppleCertificates {
  const read = (name: string) => {
    const value = env[name];
    if (!value) throw new Error(`Falta ${name}`);
    return Buffer.from(value, "base64");
  };
  return {
    wwdr: read(names.wwdr),
    signerCert: read(names.signerCert),
    signerKey: read(names.signerKey),
    signerKeyPassphrase: env.APPLE_PASS_KEY_PASSPHRASE || undefined,
  };
}

/** images: nombre del archivo dentro del pase ("icon.png", "strip@2x.png"…) y su contenido. */
export function signPass(passJson: object, images: Record<string, Buffer>, certificates: AppleCertificates): Buffer {
  const pass = new PKPass({ "pass.json": Buffer.from(JSON.stringify(passJson)), ...images }, certificates);
  return pass.getAsBuffer();
}
