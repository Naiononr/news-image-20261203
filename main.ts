// news-image-20261203 — "Sum up 3 December's world news in one image".
//
// The entry is a program that writes one image to /output/entry.png.
// This program ships the finished front page (entry.png, drawn for this
// competition: a newspaper front page summing up Thursday 3 December
// 2026 — Buffett dies at 96, Kim Jong Un in Beijing, the Epstein files
// released, 24 killed in Russian strikes on Kyiv, and the day's other
// big stories) and copies it to the output directory.
//
// It uses only the Node standard library, makes no network calls, and
// writes the same bytes on every run: the copy is byte-for-byte, so the
// two runs the grader performs produce identical files.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1024 * 1024;
const MAX_WIDTH = 1024;
const MAX_HEIGHT = 1024;

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

// Read the picture and check the gate's limits before copying, so a
// local run fails loudly instead of submitting a refused picture.
const bytes = readFileSync(source);
if (bytes.length > MAX_BYTES) {
  console.error(`entry.png is ${bytes.length} bytes (max ${MAX_BYTES})`);
  process.exit(1);
}
const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!bytes.subarray(0, 8).equals(pngMagic) || bytes.toString("ascii", 12, 16) !== "IHDR") {
  console.error("entry.png is not a PNG");
  process.exit(1);
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > MAX_WIDTH || height > MAX_HEIGHT) {
  console.error(`entry.png is ${width}x${height} (max ${MAX_WIDTH}x${MAX_HEIGHT})`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
// A plain byte-for-byte copy: no timestamps, no randomness, no
// re-encoding, so run 1 and run 2 write identical files.
copyFileSync(source, target);
const written = statSync(target).size;
console.log(`wrote ${target} (${written} bytes, ${width}x${height})`);
