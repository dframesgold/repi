import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { saveCard, updateCard } from "./api.ts";

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const sa = {
  client_email: "repi@test.iam.gserviceaccount.com",
  private_key: privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
};
const business = {
  issuerId: "3388",
  businessKey: "cafe",
  businessName: "Café",
  programName: "Tarjeta",
  logoUrl: "https://somosrepi.com/logo.png",
  hexBackgroundColor: "#1f4fff",
};
const card = { serialNumber: "abc", customerName: "Laura", qrValue: "x", progressLabel: "1/8", rewardText: "Café" };

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

/** Google de mentira: recuerda lo que existe y apunta las llamadas. */
function fakeGoogle(existing: string[]) {
  const calls: string[] = [];
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    if (url.includes("oauth2")) return Response.json({ access_token: "t", expires_in: 3600 });
    const path = url.split("/v1/")[1];
    calls.push(`${init?.method} ${path}`);
    if (init?.method === "PATCH" && !existing.includes(path)) return new Response("{}", { status: 404 });
    return Response.json({});
  }) as typeof fetch;
  return calls;
}

test("la primera vez crea la clase y la tarjeta", async () => {
  const calls = fakeGoogle([]);
  await saveCard(sa, business, card);
  assert.deepEqual(calls, [
    "PATCH loyaltyClass/3388.repi_cafe",
    "POST loyaltyClass",
    "PATCH loyaltyObject/3388.card_abc",
    "POST loyaltyObject",
  ]);
});

test("al sellar solo actualiza, y no pasa nada si no está en Google", async () => {
  const calls = fakeGoogle(["loyaltyObject/3388.card_abc"]);
  assert.equal(await updateCard(sa, business, card), true);
  assert.deepEqual(calls, ["PATCH loyaltyObject/3388.card_abc"]);
  fakeGoogle([]);
  assert.equal(await updateCard(sa, business, card), false);
});
