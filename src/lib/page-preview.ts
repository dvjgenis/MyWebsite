import fs from "node:fs";
import path from "node:path";

function firstSentence(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  const match = clean.match(/^(.{40,220}?[.!?])(\s|$)/);
  return (match ? match[1] : clean.slice(0, 180)).trim();
}

export function previewFor(slug: string, fallback = "") {
  const file = path.resolve("src/content/pages", slug, "index.md");
  if (!fs.existsSync(file)) return fallback;
  const body = fs.readFileSync(file, "utf8").replace(/^---[\s\S]*?---\s*/, "");
  const blocks = body.split(/\n{2,}/).map((block) => block.trim());
  for (const block of blocks) {
    if (!block || block.startsWith("#") || block.startsWith("!") || block.startsWith("youtube:") || block.startsWith("era:")) {
      continue;
    }
    if (block.startsWith("- ") || /^table of contents$/i.test(block) || /^newest first/i.test(block)) continue;
    const text = block
      .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_`]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (text.length < 40) continue;
    if (/\|/.test(text) && /\d{4}/.test(text) && text.length < 90) continue;
    return firstSentence(text);
  }
  return fallback;
}
