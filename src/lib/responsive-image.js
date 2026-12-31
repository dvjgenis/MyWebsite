import fs from "node:fs";
import path from "node:path";

const WIDTHS = [480, 800, 1200, 1600];
const root = path.resolve(import.meta.dirname, "../..");

function publicFile(src) {
  if (!src || !src.startsWith("/images/")) return null;
  return path.join(root, "public", src.replace(/^\//, ""));
}

function srcsetFor(src, ext) {
  const original = publicFile(src);
  if (!original) return "";
  return WIDTHS.filter((width) => fs.existsSync(original.replace(/(\.[a-z0-9]+)$/i, `.${width}.${ext}`)))
    .map((width) => `${src.replace(/(\.[a-z0-9]+)$/i, `.${width}.${ext}`)} ${width}w`)
    .join(", ");
}

function jpegSize(buf) {
  let offset = 2;
  while (offset < buf.length) {
    if (buf[offset] !== 0xff) break;
    const marker = buf[offset + 1];
    const size = buf.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) };
    }
    offset += 2 + size;
  }
  return null;
}

export function imageSize(src) {
  const file = publicFile(src);
  if (!file || !fs.existsSync(file)) return null;
  const buf = fs.readFileSync(file);
  if (buf[0] === 0x89 && buf[1] === 0x50) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) return jpegSize(buf);
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
    const type = buf.toString("ascii", 12, 16);
    if (type === "VP8X") {
      return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
    }
    if (type === "VP8 ") {
      return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    }
  }
  return null;
}

export function responsiveImage(src, sizes = "(max-width: 767px) 100vw, (max-width: 1152px) 70vw, 800px") {
  const size = imageSize(src) || { width: 1200, height: 800 };
  const webp = srcsetFor(src, "webp");
  const avif = srcsetFor(src, "avif");
  return {
    src,
    width: size.width,
    height: size.height,
    srcset: webp || undefined,
    avifSrcset: avif || undefined,
    sizes,
  };
}
