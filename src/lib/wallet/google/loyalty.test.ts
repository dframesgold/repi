import { test } from "node:test";
import assert from "node:assert/strict";
import { createVerify, generateKeyPairSync } from "node:crypto";
import { buildLoyaltyObject, buildSaveUrl, classId, objectId } from "./loyalty.ts";

const business = {
  issuerId: "3388000000012345678",
  businessKey: "cafe-roma",
  businessName: "Café Roma",
  programName: "Tarjeta de cafés",
  logoUrl: "https://somosrepi.com/logo.png",
  hexBackgroundColor: "#1f4fff",
};
const card = {
  serialNumber: "a1b2c3d4e5f6",
  customerName: "Laura",
  qrValue: "secret123",
  progressLabel: "7/10",
  rewardText: "Un café gratis",
};

test("identificadores de clase y objeto", () => {
  assert.equal(classId(business), "3388000000012345678.repi_cafe-roma");
  assert.equal(objectId(business.issuerId, card.serialNumber), "3388000000012345678.card_a1b2c3d4e5f6");
  assert.throws(() => classId({ ...business, businessKey: "café roma" }));
});

test("el objeto lleva el QR y los sellos", () => {
  const o = buildLoyaltyObject(business, card);
  assert.equal(o.barcode.value, "secret123");
  assert.equal(o.loyaltyPoints.balance.string, "7/10");
  assert.equal(o.classId, classId(business));
});

test("el enlace de guardar está firmado y se puede verificar", () => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const sa = { client_email: "repi@test.iam.gserviceaccount.com", private_key: privateKey.export({ type: "pkcs8", format: "pem" }).toString() };
  const url = buildSaveUrl(sa, business, card.serialNumber, ["https://somosrepi.com"]);
  assert.ok(url.startsWith("https://pay.google.com/gp/v/save/"));

  const [h, p, s] = url.split("/").pop()!.split(".");
  const ok = createVerify("RSA-SHA256").update(`${h}.${p}`).verify(publicKey, Buffer.from(s, "base64url"));
  assert.ok(ok);

  const claims = JSON.parse(Buffer.from(p, "base64url").toString());
  assert.equal(claims.typ, "savetowallet");
  assert.equal(claims.payload.loyaltyObjects[0].id, objectId(business.issuerId, card.serialNumber));
  assert.ok(url.length < 1800, "Google recomienda enlaces de menos de 1800 caracteres");
});
