import fs from "node:fs";
import path from "node:path";
import { imageSize } from "./responsive-image.js";

const WIDTHS = [480, 800, 1200, 1600];
const root = path.resolve(import.meta.dirname, "../..");

function classList(node) {
  const c = node?.properties?.className;
  if (!c) return [];
  return Array.isArray(c) ? c : String(c).split(/\s+/);
}

function isElement(node, tag) {
  return node?.type === "element" && (!tag || node.tagName === tag);
}

function nodeText(node) {
  if (!node) return "";
  if (node.type === "text") return node.value || "";
  if (!node.children) return "";
  return node.children.map(nodeText).join("");
}

function publicPathFromSrc(src) {
  if (!src || typeof src !== "string") return null;
  if (!src.startsWith("/images/")) return null;
  return path.join(root, "public", src.replace(/^\//, ""));
}

function variantSrc(src, width, ext) {
  return src.replace(/(\.[a-z0-9]+)$/i, `.${width}.${ext}`);
}

function fileExists(file) {
  try {
    return fs.existsSync(file);
  } catch {
    return false;
  }
}

function srcsetFor(src, ext) {
  const original = publicPathFromSrc(src);
  if (!original) return "";
  const parts = [];
  for (const width of WIDTHS) {
    const variant = original.replace(/(\.[a-z0-9]+)$/i, `.${width}.${ext}`);
    if (fileExists(variant)) parts.push(`${variantSrc(src, width, ext)} ${width}w`);
  }
  return parts.join(", ");
}

function youtubeIdFromEmbed(node) {
  const iframe = (node.children || []).find((child) => isElement(child, "iframe"));
  const src = iframe?.properties?.src ? String(iframe.properties.src) : "";
  const match = src.match(/embed\/([A-Za-z0-9_-]{11})/);
  return match ? match[1] : "";
}

function youtubeIframe(id) {
  return {
    type: "element",
    tagName: "iframe",
    properties: {
      src: `https://www.youtube-nocookie.com/embed/${id}?enablejsapi=1`,
      title: "YouTube video",
      tabIndex: -1,
      loading: "lazy",
      allow:
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
      allowFullScreen: true,
      referrerpolicy: "strict-origin-when-cross-origin",
    },
    children: [],
  };
}

function nearestHeading(stack) {
  for (let i = stack.length - 1; i >= 0; i -= 1) {
    const node = stack[i];
    if (isElement(node) && /^h[1-6]$/.test(node.tagName)) {
      const text = nodeText(node).replace(/\s+/g, " ").trim();
      if (text) return text;
    }
    if (isElement(node, "article") || isElement(node, "details")) {
      const heading = (node.children || [])
        .flatMap((child) => [child, ...(child.children || [])])
        .find((child) => isElement(child) && /^h[1-6]$/.test(child.tagName));
      const text = heading ? nodeText(heading).replace(/\s+/g, " ").trim() : "";
      if (text) return text;
    }
  }
  return "";
}

export function rehypeMedia() {
  return (tree) => {
    let imageIndex = 0;
    const walk = (node, stack, parent, index) => {
      if (!node) return;
      if (isElement(node, "div") && classList(node).includes("youtube-embed")) {
        const id = node.properties?.["data-youtube-id"] || youtubeIdFromEmbed(node);
        if (id) {
          node.properties ||= {};
          node.properties["data-youtube-id"] = id;
          const hasIframe = (node.children || []).some((child) => isElement(child, "iframe"));
          if (!hasIframe) node.children = [youtubeIframe(id)];
        }
      }

      if (isElement(node, "img")) {
        node.properties ||= {};
        const src = String(node.properties.src || "");
        const currentAlt = node.properties.alt;
        const gallery = stack.find((item) => item?.properties?.["data-gallery-alt"]);
        if (gallery?.properties?.["data-gallery-alt"]) {
          node.properties.alt = gallery.properties["data-gallery-alt"];
        } else if (currentAlt == null || String(currentAlt).trim() === "") {
          const heading = nearestHeading(stack);
          if (heading && !src.includes("i.ytimg.com")) {
            node.properties.alt = heading;
            node.properties["data-alt-derived"] = "heading";
          } else if (!src.includes("i.ytimg.com")) {
            node.properties.alt = "";
          }
        }

        if (src.startsWith("/images/") && !/\.svg($|\?)/i.test(src)) {
          const webp = srcsetFor(src, "webp");
          const avif = srcsetFor(src, "avif");
          const size = imageSize(src);
          node.properties.sizes ||= "(max-width: 767px) 100vw, (max-width: 1152px) 70vw, 800px";
          if (size) {
            node.properties.width = size.width;
            node.properties.height = size.height;
          } else {
            if (!node.properties.width) node.properties.width = 1200;
            if (!node.properties.height) node.properties.height = 800;
          }
          if ((webp || avif) && parent && typeof index === "number" && parent.tagName !== "picture") {
            const sources = [];
            if (avif) {
              sources.push({
                type: "element",
                tagName: "source",
                properties: { type: "image/avif", srcset: avif, sizes: node.properties.sizes },
                children: [],
              });
            }
            if (webp) {
              sources.push({
                type: "element",
                tagName: "source",
                properties: { type: "image/webp", srcset: webp, sizes: node.properties.sizes },
                children: [],
              });
            }
            parent.children[index] = {
              type: "element",
              tagName: "picture",
              properties: {},
              children: [...sources, node],
            };
          } else if (webp) {
            node.properties.srcset = webp;
          }
        }

        const inHeader = stack.some(
          (item) => isElement(item, "header") && classList(item).includes("page-header"),
        );
        if (!inHeader) {
          if (imageIndex === 0) {
            node.properties.loading = "eager";
            node.properties.fetchpriority = "high";
            node.properties.decoding = "async";
          } else {
            node.properties.loading = node.properties.loading || "lazy";
            node.properties.decoding = "async";
          }
          imageIndex += 1;
        }
      }

      const nextStack = [...stack, node];
      (node.children || []).forEach((child, childIndex) => walk(child, nextStack, node, childIndex));
    };
    (tree.children || []).forEach((child, index) => walk(child, [], tree, index));
  };
}
