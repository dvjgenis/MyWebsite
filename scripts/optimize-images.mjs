#!/usr/bin/env node
/**
 * Generate responsive WebP/AVIF variants next to originals in public/images.
 * Originals are kept. Skips SVG/GIF and already-fresh variants.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const imagesDir = path.join(root, "public/images");
const WIDTHS = [480, 800, 1200, 1600];
const SOURCE = /\.(jpe?g|png|webp)$/i;
const VARIANT = /\.(480|800|1200|1600)\.(webp|avif)$/i;
const FILE_CONCURRENCY = 2;

if (typeof sharp.concurrency === "function") sharp.concurrency(1);

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, acc);
    else if (SOURCE.test(ent.name) && !VARIANT.test(ent.name)) acc.push(p);
  }
  return acc;
}

async function writeVariant(src, dest, width, format) {
  if (fs.existsSync(dest) && fs.statSync(dest).mtimeMs >= fs.statSync(src).mtimeMs) return false;
  const pipeline = sharp(src).rotate().resize({ width, withoutEnlargement: true });
  if (format === "avif") await pipeline.avif({ quality: 52, effort: 0 }).toFile(dest);
  else await pipeline.webp({ quality: 74 }).toFile(dest);
  return true;
}

async function runPool(items, limit, worker) {
  let next = 0;
  async function run() {
    while (next < items.length) {
      const i = next++;
      await worker(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
}

const files = walk(imagesDir);
let written = 0;
console.log(`optimize-images: node ${process.version} files=${files.length} concurrency=${FILE_CONCURRENCY}`);

await runPool(files, FILE_CONCURRENCY, async (file, index) => {
  const meta = await sharp(file).metadata();
  for (const width of WIDTHS) {
    if (meta.width && meta.width < width && width !== WIDTHS[0]) continue;
    const webp = file.replace(/\.[a-z0-9]+$/i, `.${width}.webp`);
    const avif = file.replace(/\.[a-z0-9]+$/i, `.${width}.avif`);
    if (await writeVariant(file, webp, width, "webp")) written += 1;
    if (await writeVariant(file, avif, width, "avif")) written += 1;
  }
  if ((index + 1) % 50 === 0 || index + 1 === files.length) {
    console.log(`optimize-images: ${index + 1}/${files.length} files, ${written} variants`);
  }
});

console.log(`optimize-images: ${files.length} originals, ${written} variants written`);
