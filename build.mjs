// Build: node build.mjs
// Reads private/ (plain words, photos, videos, page markup) and src/ (public shell),
// encrypts everything private with AES-256-GCM using a key derived from the passcode
// (PBKDF2-SHA256), and writes the deployable site to public/.
// Upload ONLY public/. Never upload private/.
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync, readdirSync } from "node:fs";
import { createHash, randomBytes, pbkdf2Sync, createCipheriv } from "node:crypto";
import { join, extname } from "node:path";
import vm from "node:vm";

const ROOT = new URL(".", import.meta.url).pathname;
const ITER = 200000; // must match src/script.js
const MIME = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4", ".webm": "video/webm" };

// 1. load the private config
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(readFileSync(join(ROOT, "private/config.js"), "utf8"), ctx);
const config = JSON.parse(JSON.stringify(ctx.window.CONFIG));
const passcode = String(config.passcode || "");
if (!/^\d{8}$/.test(passcode)) throw new Error("passcode in private/config.js must be 8 digits (DDMMYYYY)");
delete config.passcode; delete config.wrongMessages_unused;

// 2. fresh output folder
const OUT = join(ROOT, "public");
rmSync(OUT, { recursive: true, force: true }); mkdirSync(join(OUT, "v"), { recursive: true });

// 3. key from passcode
const salt = randomBytes(16);
const key = pbkdf2Sync(passcode, salt, ITER, 32, "sha256");
const seal = (buf) => {
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([c.update(buf), c.final()]);
  return { iv, body: Buffer.concat([ct, c.getAuthTag()]) }; // WebCrypto wants ciphertext||tag
};

// 4. encrypt every asset the config refers to
const assets = {};
const refs = new Set(JSON.stringify(config).match(/assets\/[A-Za-z0-9_\-./]+/g) || []);
for (const ref of refs) {
  const src = join(ROOT, "private", ref);
  if (!existsSync(src)) throw new Error("missing asset: " + ref);
  const name = createHash("sha256").update(salt).update(ref).digest("hex").slice(0, 20) + ".bin";
  const { iv, body } = seal(readFileSync(src));
  writeFileSync(join(OUT, "v", name), Buffer.concat([iv, body]));
  assets[ref] = { file: "v/" + name, mime: MIME[extname(ref).toLowerCase()] || "application/octet-stream" };
}

// 5. the vault: config + page markup + asset map
const html = readFileSync(join(ROOT, "private/site.html"), "utf8");
const { iv, body } = seal(Buffer.from(JSON.stringify({ config, html, assets })));
writeFileSync(join(OUT, "v/vault.bin"), Buffer.concat([salt, iv, body]));

// 6. public shell + SEO files
for (const f of readdirSync(join(ROOT, "src"))) if (!f.startsWith("_old")) copyFileSync(join(ROOT, "src", f), join(OUT, f));
console.log(`built public/  (${refs.size} assets encrypted, vault ${(readFileSync(join(OUT, "v/vault.bin")).length / 1024).toFixed(0)} KB)`);
