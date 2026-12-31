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

function el(tagName, properties, children = []) {
  return { type: "element", tagName, properties, children };
}

function significantChildren(node) {
  return (node?.children || []).filter((child) => child.type !== "text" || String(child.value || "").trim());
}

function findImg(node) {
  if (!node) return null;
  if (isElement(node, "img")) return node;
  for (const child of node.children || []) {
    const hit = findImg(child);
    if (hit) return hit;
  }
  return null;
}

function isImageBlock(node) {
  if (isElement(node, "img") || isElement(node, "picture") || isElement(node, "figure")) {
    return Boolean(findImg(node));
  }
  if (!isElement(node, "p")) return false;
  const kids = significantChildren(node);
  return kids.length === 1 && (isElement(kids[0], "img") || isElement(kids[0], "picture") || Boolean(findImg(kids[0])));
}

function isParagraph(node) {
  return isElement(node, "p") && !isImageBlock(node) && nodeText(node).trim();
}

function words(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 3);
}

function relatedScore(caption, paragraph) {
  const captionWords = new Set(words(caption));
  if (!captionWords.size) return 0;
  return words(paragraph).filter((word) => captionWords.has(word)).length;
}

function cloneImg(img) {
  return {
    type: "element",
    tagName: "img",
    properties: { ...(img.properties || {}) },
    children: [],
  };
}

function photoButton(img, caption) {
  const src = String(img.properties?.src || "");
  const alt = String(img.properties?.alt || "");
  return el(
    "button",
    {
      type: "button",
      className: ["essay-photo"],
      "data-gallery-src": src,
      "data-gallery-alt": alt,
      "data-gallery-caption": caption || alt,
      "aria-label": alt ? `View photo: ${alt}` : "View photo full size",
    },
    [cloneImg(img)],
  );
}

function figureFor(image, { side = "right" } = {}) {
  const caption = image.caption;
  const img = cloneImg(image.img);
  img.properties ||= {};
  img.properties.sizes = "(max-width: 639px) 100vw, 280px";
  if (caption) img.properties.alt = caption;
  const children = [photoButton(img, caption)];
  if (caption) {
    children.push(el("figcaption", { className: ["essay-caption"] }, [{ type: "text", value: caption }]));
  }
  return el(
    "figure",
    {
      className: ["essay-float", `essay-float--${side}`, "snapshot"],
    },
    children,
  );
}

function youtubeEmbed(id) {
  return el("div", { className: ["youtube-embed"], "data-youtube-id": id }, [
    el(
      "iframe",
      {
        src: `https://www.youtube-nocookie.com/embed/${id}?enablejsapi=1`,
        title: "YouTube video",
        tabIndex: -1,
        loading: "lazy",
        allow:
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
        allowFullScreen: true,
        referrerpolicy: "strict-origin-when-cross-origin",
      },
      [],
    ),
  ]);
}

function convertYoutube(nodes) {
  return nodes.map((node) => {
    if (isElement(node, "p")) {
      const text = nodeText(node).trim();
      const match = text.match(/^youtube:([A-Za-z0-9_-]{11})$/);
      if (match) return youtubeEmbed(match[1]);
    }
    if (node.children) node.children = convertYoutube(node.children);
    return node;
  });
}

function collectImages(nodes) {
  const images = [];
  const kept = [];
  for (const node of nodes) {
    if (isImageBlock(node)) {
      const img = findImg(node);
      if (!img) {
        kept.push(node);
        continue;
      }
      const caption = String(img.properties?.alt || "").trim();
      images.push({
        img,
        caption,
        originalIndex: kept.length,
        stacked: false,
      });
      continue;
    }
    kept.push(node);
  }
  return { images, kept };
}

function markStacks(images, originalNodes) {
  let run = 0;
  const imagePositions = [];
  originalNodes.forEach((node, index) => {
    if (isImageBlock(node)) imagePositions.push(index);
  });
  images.forEach((image, i) => {
    const pos = imagePositions[i];
    const prev = imagePositions[i - 1];
    const next = imagePositions[i + 1];
    image.stacked = (prev != null && pos === prev + 1) || (next != null && next === pos + 1);
    image.originalPos = pos;
    run += 1;
  });
  return run;
}

function paragraphSlots(nodes) {
  return nodes
    .map((node, index) => (isParagraph(node) ? index : -1))
    .filter((index) => index >= 0);
}

function nearestParagraphAfter(nodes, fromIndex) {
  for (let i = fromIndex; i < nodes.length; i += 1) {
    if (isParagraph(nodes[i])) return i;
  }
  for (let i = fromIndex; i >= 0; i -= 1) {
    if (isParagraph(nodes[i])) return i;
  }
  return -1;
}

function chooseParagraph(image, paragraphs, nodes, used) {
  if (!image.stacked) {
    for (let i = Math.min(image.keptIndex - 1, nodes.length - 1); i >= 0; i -= 1) {
      if (isParagraph(nodes[i]) && !used.has(i)) return i;
    }
    const nearby = nearestParagraphAfter(nodes, image.keptIndex);
    if (nearby >= 0 && !used.has(nearby)) return nearby;
  }
  if (image.caption) {
    let best = -1;
    let bestScore = 1;
    for (const index of paragraphs) {
      if (used.has(index)) continue;
      const score = relatedScore(image.caption, nodeText(nodes[index]));
      if (score > bestScore) {
        bestScore = score;
        best = index;
      }
    }
    if (best >= 0) return best;
  }
  return -1;
}

function evenSlots(count, paragraphs) {
  if (!count || !paragraphs.length) return [];
  const gap = paragraphs.length >= count * 3 ? 3 : paragraphs.length >= count * 2 ? 2 : 1;
  const slots = [];
  let cursor = Math.min(gap - 1, paragraphs.length - 1);
  for (let i = 0; i < count; i += 1) {
    while (slots.includes(paragraphs[cursor]) && cursor < paragraphs.length - 1) cursor += 1;
    slots.push(paragraphs[Math.min(cursor, paragraphs.length - 1)]);
    cursor = Math.min(cursor + gap, paragraphs.length - 1);
  }
  return slots;
}

export function rehypeEssayLayout() {
  return (tree) => {
    const original = convertYoutube(tree.children || []);
    const { images, kept } = collectImages(original);
    markStacks(images, original);

    images.forEach((image) => {
      let keptIndex = 0;
      let seen = 0;
      for (const node of original) {
        if (isImageBlock(node)) {
          if (seen === images.indexOf(image)) break;
          seen += 1;
        } else {
          keptIndex += 1;
        }
      }
      image.keptIndex = keptIndex;
    });

    if (images[0] && images[0].keptIndex === 0) images[0].stacked = false;

    const paragraphs = paragraphSlots(kept);
    const used = new Set();
    const placements = [];

    images.forEach((image) => {
      const chosen = chooseParagraph(image, paragraphs, kept, used);
      if (chosen >= 0) {
        used.add(chosen);
        placements.push({ image, after: chosen });
      }
    });

    const leftover = images.filter((image) => !placements.some((item) => item.image === image));
    const freeParagraphs = paragraphs.filter((index) => !used.has(index));
    evenSlots(leftover.length, freeParagraphs.length ? freeParagraphs : paragraphs).forEach((after, i) => {
      if (!leftover[i]) return;
      placements.push({ image: leftover[i], after });
      used.add(after);
    });

    placements.sort((a, b) => a.after - b.after || images.indexOf(a.image) - images.indexOf(b.image));

    const spaced = [];
    for (const item of placements) {
      const prev = spaced[spaced.length - 1];
      if (prev && item.after <= prev.after) {
        const nextPara = paragraphs.find((index) => index > prev.after);
        if (nextPara == null) continue;
        item.after = nextPara;
      }
      spaced.push(item);
    }

    const out = [];
    let floatIndex = 0;
    kept.forEach((node, index) => {
      spaced
        .filter((item) => item.after === index)
        .forEach((item) => {
          const side = floatIndex % 2 === 0 ? "right" : "left";
          out.push(figureFor(item.image, { side }));
          floatIndex += 1;
        });
      out.push(node);
    });

    tree.children = out;
  };
}
