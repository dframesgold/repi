// Avisa a los iPhones de que su tarjeta ha cambiado. El aviso va vacío: al recibirlo, el iPhone
// pide la tarjeta nueva a /api/apple. Se envía por HTTP/2 con el mismo certificado que firma las tarjetas.

import { connect, type ClientHttp2Session } from "node:http2";
import type { AppleCertificates } from "./pkpass.ts";

type Options = { host?: string; ca?: Buffer };

function send(session: ClientHttp2Session, topic: string, token: string) {
  return new Promise<number>((resolve, reject) => {
    const request = session.request({
      ":method": "POST",
      ":path": `/3/device/${token}`,
      "apns-topic": topic,
      "apns-push-type": "background",
      "apns-priority": "5",
    });
    let status = 0;
    request.on("response", (headers) => (status = Number(headers[":status"])));
    request.on("error", reject);
    request.on("end", () => resolve(status));
    request.resume();
    request.end("{}");
  });
}

/** Devuelve cuántos avisos ha aceptado Apple. Un iPhone que ya no tiene la tarjeta (410) no es un error. */
export async function pushUpdate(tokens: string[], topic: string, certificates: AppleCertificates, options: Options = {}) {
  if (!tokens.length) return 0;
  const session = connect(options.host ?? "https://api.push.apple.com", {
    cert: certificates.signerCert,
    key: certificates.signerKey,
    passphrase: certificates.signerKeyPassphrase,
    ca: options.ca,
  });
  const failed = new Promise<never>((_, reject) => {
    session.on("error", reject);
    session.setTimeout(8000, () => {
      session.destroy();
      reject(new Error("Apple no ha contestado al aviso"));
    });
  });
  try {
    const statuses = await Promise.race([Promise.all(tokens.map((token) => send(session, topic, token))), failed]);
    const rejected = statuses.filter((status) => status !== 200 && status !== 410);
    if (rejected.length) throw new Error(`Apple ha rechazado ${rejected.length} avisos: ${rejected.join(", ")}`);
    return statuses.filter((status) => status === 200).length;
  } finally {
    session.close();
  }
}
