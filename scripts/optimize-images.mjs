#!/usr/bin/env node
/**
 * Generate responsive WebP/AVIF variants next to originals in public/images.
 * Originals are kept. Skips SVG/GIF and already-fresh variants.
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const imagesDir = path.join(root, "public/images");
const WIDTHS = [480, 800, 1200, 1600];
const SOURCE = /\.(jpe?g|png|webp)$/i;
const VARIANT = /\.(480|800|1200|1600)\.(webp|avif)$/i;
const started = Date.now();

function rssMb() {
  return Math.round(process.memoryUsage().rss / 1024 / 1024);
}

function agentLog(hypothesisId, location, message, data) {
  // #region agent log
  fetch("http://127.0.0.1:7360/ingest/9fea4677-4e78-4006-beba-1a3e9ea2ffe0", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "99353a" },
    body: JSON.stringify({
      sessionId: "99353a",
      runId: "pre-fix",
      hypothesisId,
      location,
      message,
      data,
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  console.log(`[agent-log ${hypothesisId}] ${message} ${JSON.stringify(data)}`);
  // #endregion
}

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, acc);
    else if (SOURCE.test(ent.name) && !VARIANT.test(ent.name)) acc.push(p);
  }
  return acc;
}

let sharp;
try {
  sharp = (await import("sharp")).default;
  // #region agent log
  agentLog("A", "scripts/optimize-images.mjs:sharp-import", "sharp loaded", {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    rssMb: rssMb(),
    sharp: sharp?.versions?.sharp,
    vips: sharp?.versions?.vips,
  });
  // #endregion
} catch (error) {
  // #region agent log
  agentLog("B", "scripts/optimize-images.mjs:sharp-import", "sharp failed to load", {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    rssMb: rssMb(),
    error: String(error),
    stack: error?.stack?.split("\n").slice(0, 6),
  });
  // #endregion
  throw error;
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
let stale = 0;
for (const file of files) {
  for (const width of WIDTHS) {
    for (const ext of ["webp", "avif"]) {
      const dest = file.replace(/\.[a-z0-9]+$/i, `.${width}.${ext}`);
      if (!fs.existsSync(dest) || fs.statSync(dest).mtimeMs < fs.statSync(file).mtimeMs) stale += 1;
    }
  }
}
// #region agent log
agentLog("C", "scripts/optimize-images.mjs:inventory", "image inventory before encode", {
  originals: files.length,
  staleVariants: stale,
  rssMb: rssMb(),
  imagesDirExists: fs.existsSync(imagesDir),
});
// #endregion

let written = 0;
let firstError = null;
const fileConcurrency = 2;
if (typeof sharp.concurrency === "function") sharp.concurrency(1);
console.log(
  `optimize-images: node ${process.version} files=${files.length} stale=${stale} concurrency=${fileConcurrency} vercel=${Boolean(process.env.VERCEL)}`,
);
try {
  await runPool(files, fileConcurrency, async (file, index) => {
    try {
      const meta = await sharp(file).metadata();
      for (const width of WIDTHS) {
        if (meta.width && meta.width < width && width !== WIDTHS[0]) continue;
        const webp = file.replace(/\.[a-z0-9]+$/i, `.${width}.webp`);
        const avif = file.replace(/\.[a-z0-9]+$/i, `.${width}.avif`);
        if (await writeVariant(file, webp, width, "webp")) written += 1;
        if (await writeVariant(file, avif, width, "avif")) written += 1;
      }
      if ((index + 1) % 50 === 0 || index + 1 === files.length) {
        console.log(`optimize-images: ${index + 1}/${files.length} files, ${written} variants, ${rssMb()}MB rss`);
      }
    } catch (error) {
      if (!firstError) {
        firstError = { file, error: String(error) };
        // #region agent log
        agentLog("D", "scripts/optimize-images.mjs:file", "first image encode error", {
          file,
          error: String(error),
          rssMb: rssMb(),
        });
        // #endregion
      }
      throw error;
    }
  });
  // #region agent log
  agentLog("E", "scripts/optimize-images.mjs:done", "optimize-images finished", {
    originals: files.length,
    written,
    durationMs: Date.now() - started,
    rssMb: rssMb(),
  });
  // #endregion
} catch (error) {
  // #region agent log
  agentLog("E", "scripts/optimize-images.mjs:fatal", "optimize-images aborted", {
    error: String(error),
    stack: error?.stack?.split("\n").slice(0, 8),
    written,
    durationMs: Date.now() - started,
    rssMb: rssMb(),
    firstError,
  });
  // #endregion
  throw error;
}

console.log(`optimize-images: ${files.length} originals, ${written} variants written`);
