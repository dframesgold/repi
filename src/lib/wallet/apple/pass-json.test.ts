import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPassJson, hexToRgb } from "./pass-json.ts";

const config = { teamId: "ABCDE12345", passTypeId: "pass.com.somosrepi.loyalty", webServiceURL: "https://app.somosrepi.com/api/apple" };
const card = {
  serialNumber: "a1b2c3d4e5f6",
  authToken: "0123456789abcdef0123",
  businessName: "Café Roma",
  primaryColor: "#1f4fff",
  customerName: "Laura",
  qrValue: "secret123",
  progressLabel: "7/10",
  rewardText: "Un café gratis",
};

test("convierte el color", () => {
  assert.equal(hexToRgb("#1f4fff"), "rgb(31, 79, 255)");
  assert.throws(() => hexToRgb("azul"));
});

test("pass.json con QR, sellos y servicio web", () => {
  const p = buildPassJson(config, card);
  assert.equal(p.barcodes[0].message, "secret123");
  assert.equal(p.storeCard.headerFields[0].value, "7/10");
  assert.equal(p.webServiceURL, config.webServiceURL);
  assert.equal(p.passTypeIdentifier, "pass.com.somosrepi.loyalty");
});

test("rechaza un token demasiado corto", () => {
  assert.throws(() => buildPassJson(config, { ...card, authToken: "corto" }));
});

test("solo notifica cuando hay un aviso", () => {
  const [none] = buildPassJson(config, card).storeCard.backFields;
  assert.equal("changeMessage" in none, false);
  const [message] = buildPassJson(config, { ...card, latestMessage: "Hola, Laura" }).storeCard.backFields;
  assert.deepEqual(message, { key: "message", label: "Último mensaje", value: "Hola, Laura", changeMessage: "%@" });
});
