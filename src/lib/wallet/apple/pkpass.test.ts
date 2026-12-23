import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createSecureServer } from "node:http2";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { signPass, type AppleCertificates } from "./pkpass.ts";
import { pushUpdate } from "./push.ts";

// Certificados de mentira: una autoridad que hace de Apple y un certificado firmado por ella.
const dir = mkdtempSync(join(tmpdir(), "repi-"));
const file = (name: string) => join(dir, name);
const openssl = (...args: string[]) => execFileSync("openssl", args, { cwd: dir, stdio: ["ignore", "pipe", "pipe"] });
openssl("req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", "ca.key", "-out", "ca.pem", "-subj", "/CN=Apple de prueba", "-days", "2");
openssl("req", "-newkey", "rsa:2048", "-nodes", "-keyout", "pass.key", "-out", "pass.csr", "-subj", "/UID=pass.com.somosrepi.loyalty/CN=localhost/OU=TEAM");
writeFileSync(file("ext"), "subjectAltName=DNS:localhost");
openssl("x509", "-req", "-in", "pass.csr", "-CA", "ca.pem", "-CAkey", "ca.key", "-CAcreateserial", "-out", "pass.pem", "-days", "2", "-extfile", "ext");
const certificates: AppleCertificates = {
  wwdr: readFileSync(file("ca.pem")),
  signerCert: readFileSync(file("pass.pem")),
  signerKey: readFileSync(file("pass.key")),
};

/** Lee un zip sin comprimir, que es como los genera passkit-generator. */
function unzip(zip: Buffer) {
  const files: Record<string, Buffer> = {};
  let at = 0;
  while (zip.readUInt32LE(at) === 0x04034b50) {
    const size = zip.readUInt32LE(at + 18);
    const nameLength = zip.readUInt16LE(at + 26);
    const start = at + 30 + nameLength + zip.readUInt16LE(at + 28);
    files[zip.toString("utf8", at + 30, at + 30 + nameLength)] = zip.subarray(start, start + size);
    at = start + size;
  }
  return files;
}

test("el .pkpass lleva la firma y las huellas correctas", () => {
  const json = {
    formatVersion: 1,
    passTypeIdentifier: "pass.com.somosrepi.loyalty",
    teamIdentifier: "TEAM",
    serialNumber: "abc",
    organizationName: "Café",
    description: "Tarjeta",
    storeCard: { headerFields: [{ key: "stamps", label: "SELLOS", value: "1/8" }] },
  };
  const files = unzip(signPass(json, { "icon.png": Buffer.from("icono"), "strip.png": Buffer.from("sellos") }, certificates));
  const manifest = JSON.parse(files["manifest.json"].toString());
  for (const name of ["pass.json", "icon.png", "strip.png"])
    assert.equal(manifest[name], createHash("sha1").update(files[name]).digest("hex"), name);
  assert.equal(JSON.parse(files["pass.json"].toString()).storeCard.headerFields[0].value, "1/8");

  writeFileSync(file("signature"), files.signature);
  writeFileSync(file("manifest.json"), files["manifest.json"]);
  openssl("smime", "-verify", "-inform", "DER", "-in", "signature", "-content", "manifest.json", "-CAfile", "ca.pem", "-purpose", "any", "-out", "ok");
});

test("avisa a cada iPhone con el tema del pase", async () => {
  const seen: string[] = [];
  const server = createSecureServer({
    cert: certificates.signerCert,
    key: certificates.signerKey,
    ca: certificates.wwdr,
    requestCert: true,
    rejectUnauthorized: true,
  });
  server.on("stream", (stream, headers) => {
    seen.push(`${headers[":path"]} ${headers["apns-topic"]}`);
    const path = String(headers[":path"]);
    stream.respond({ ":status": path.endsWith("gone") ? 410 : path.endsWith("bad") ? 403 : 200 });
    stream.end();
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const address = server.address() as { port: number };
  const options = { host: `https://localhost:${address.port}`, ca: certificates.wwdr };
  try {
    assert.equal(await pushUpdate(["aa", "gone"], "pass.x", certificates, options), 1);
    assert.deepEqual(seen.sort(), ["/3/device/aa pass.x", "/3/device/gone pass.x"]);
    await assert.rejects(pushUpdate(["bad"], "pass.x", certificates, options), /403/);
    assert.equal(await pushUpdate([], "pass.x", certificates, options), 0);
  } finally {
    server.close();
  }
});
