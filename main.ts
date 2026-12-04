// News Image entry for make.fun's news-image-20261204 bounty.
// The newspaper front page (THE DAILY SIGNAL, Friday 4 December 2026; lead:
// "Warren: Huang Lied to Congress") is stored as base64 text parts in this
// repository. This program joins the parts in numeric order, verifies the
// SHA-256 of the decoded bytes, and writes the image to /output/entry.png.
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED_SHA256 =
  "e99429d89898f645ea079a88bc28748db9d44788437862defa4b4d01fed74a15";

const here = dirname(fileURLToPath(import.meta.url));
const partNames = readdirSync(here)
  .filter((name) => /^entry-part-\d+\.b64$/.test(name))
  .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
if (partNames.length === 0) {
  throw new Error("no entry-part-*.b64 files found");
}
const base64 = partNames
  .map((name) => readFileSync(join(here, name), "utf8").trim())
  .join("");
const bytes = Buffer.from(base64, "base64");
if (bytes.length < 100000) {
  throw new Error(`decoded image suspiciously small: ${bytes.length} bytes`);
}
const digest = createHash("sha256").update(bytes).digest("hex");
if (digest !== EXPECTED_SHA256) {
  throw new Error(`sha256 mismatch: got ${digest}`);
}
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), bytes);
