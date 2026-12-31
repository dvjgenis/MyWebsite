import fs from "node:fs";
import path from "node:path";

export interface Essay {
  id: string;
  slug: string;
  title: string;
  dateLabel: string;
  markdown: string;
  excerpt: string;
  readingMinutes: number;
  image?: string;
}

const FILE = path.resolve("src/content/pages/about/background/index.md");

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function readingMinutes(markdown: string) {
  const words = markdown
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[[^\]]*\]\([^)]+\)/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function excerptFrom(markdown: string) {
  const para = markdown
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .find((block) => block && !block.startsWith("!") && !block.startsWith("#") && !block.startsWith("youtube:"));
  return (para || "").replace(/\s+/g, " ").slice(0, 220);
}

function firstImage(markdown: string) {
  const match = markdown.match(/!\[[^\]]*\]\((\/images\/[^)]+)\)/);
  return match?.[1];
}

export function getEssays(): Essay[] {
  const raw = fs.readFileSync(FILE, "utf8");
  const body = raw.replace(/^---[\s\S]*?---\s*/, "");
  const parts = body.split(/^## /m).slice(1);
  const essays: Essay[] = [];
  for (const part of parts) {
    const newline = part.indexOf("\n");
    const heading = (newline === -1 ? part : part.slice(0, newline)).trim();
    if (/^table of contents$/i.test(heading)) continue;
    const markdown = newline === -1 ? "" : part.slice(newline + 1).trim();
    const dateMatch = heading.match(/^(.*?)\s*\((\d{1,2}\.\d{2}\.\d{2,4})\)\s*$/);
    const title = dateMatch ? dateMatch[1].trim() : heading;
    const dateLabel = dateMatch ? dateMatch[2] : "";
    const id = slugify(heading);
    const slug = slugify(title);
    essays.push({
      id,
      slug,
      title,
      dateLabel,
      markdown,
      excerpt: excerptFrom(markdown),
      readingMinutes: readingMinutes(markdown),
      image: firstImage(markdown),
    });
  }
  return essays;
}

export function essayBySlug(slug: string) {
  return getEssays().find((essay) => essay.slug === slug || essay.id === slug) ?? null;
}

export function essayHashMap() {
  return Object.fromEntries(getEssays().map((essay) => [essay.id, `/about/background/${essay.slug}/`]));
}
