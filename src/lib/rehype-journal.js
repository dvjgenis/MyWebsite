import { pageSlugFromFile } from "./page-slug.js";

function nodeText(node) {
  if (!node) return "";
  if (node.type === "text") return node.value || "";
  if (!node.children) return "";
  return node.children.map(nodeText).join("");
}

function classList(node) {
  const c = node?.properties?.className;
  if (!c) return [];
  return Array.isArray(c) ? c : String(c).split(/\s+/);
}

function isElement(node, tag) {
  return node?.type === "element" && (!tag || node.tagName === tag);
}

function el(tagName, properties, children = []) {
  return { type: "element", tagName, properties, children };
}

const ABBREVIATION = /(?:^|[\s(])(?:Dr|Mr|Mrs|Ms|Prof|St|Sr|Jr|vs|etc|No|U\.S|e\.g|i\.e|[A-Z])\.$/;

function firstSentence(text) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const ends = /[.!?](?=\s|$)/g;
  let hit;
  while ((hit = ends.exec(clean))) {
    const end = hit.index + 1;
    if (end < 40) continue;
    if (end > 240) break;
    if (ABBREVIATION.test(clean.slice(0, end))) continue;
    return clean.slice(0, end).trim();
  }
  if (clean.length <= 200) return clean;
  return `${clean.slice(0, 180).replace(/\s+\S*$/, "")}…`;
}

function cardTitle(card) {
  const heading = findHeading(card);
  return heading ? nodeText(heading).replace(/\s+/g, " ").trim() : card.properties?.["data-label"] || "";
}

function findHeading(node) {
  if (!node) return null;
  if (isElement(node) && /^h[1-6]$/.test(node.tagName)) return node;
  for (const child of node.children || []) {
    const hit = findHeading(child);
    if (hit) return hit;
  }
  return null;
}

function findKickers(card) {
  const kickers = [];
  const walk = (node) => {
    if (classList(node).includes("entry-kicker")) kickers.push(nodeText(node).trim());
    (node.children || []).forEach(walk);
  };
  walk(card);
  return kickers;
}

function findKicker(card) {
  return findKickers(card).join(" · ");
}

function cardBodyText(card) {
  const body = (card.children || []).find((child) => classList(child).includes("entry-body"));
  const source = body || card;
  const paras = [];
  const walk = (node) => {
    if (isElement(node, "p") && !classList(node).includes("entry-kicker")) {
      const text = nodeText(node).replace(/\s+/g, " ").trim();
      if (text) paras.push(text);
    }
    (node.children || []).forEach(walk);
  };
  walk(source);
  return paras.join(" ") || nodeText(source);
}

function stripInnerIds(node, keepId) {
  if (!node) return;
  if (node.properties?.id && node.tagName !== "details") {
    if (node.properties.id === keepId) delete node.properties.id;
    else if (keepId) node.properties.id = `${keepId}-${node.properties.id}`;
  }
  (node.children || []).forEach((child) => stripInnerIds(child, keepId));
}

const MONTH =
  "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
const DATE_TOKEN = `${MONTH}\\s+\\d{4}`;
const DATE_RANGE = new RegExp(
  `(${DATE_TOKEN}(?:\\s*[-–]\\s*(?:Present|${DATE_TOKEN}|\\d{4}))?(?:\\s*&\\s*${DATE_TOKEN}\\s*[-–]\\s*(?:Present|${DATE_TOKEN}))?|\\d{4}\\s*[-–]\\s*\\d{4}|\\d{1,2}\\.\\d{2}\\.\\d{2,4})`,
  "i",
);

function extractDate(card, title) {
  const kicker = findKicker(card);
  const dateFromKicker = kicker.match(DATE_RANGE);
  if (dateFromKicker) return dateFromKicker[1];
  const fromTitle = title.match(/\(([^)]+)\)\s*$/);
  if (fromTitle) return fromTitle[1];
  const fromBody = cardBodyText(card).match(DATE_RANGE);
  return fromBody ? fromBody[1] : "";
}

function findImage(node) {
  if (!node) return null;
  if (isElement(node, "img")) return node;
  for (const child of node.children || []) {
    const hit = findImage(child);
    if (hit) return hit;
  }
  return null;
}

function takeImage(node) {
  if (!node?.children) return null;
  for (let i = 0; i < node.children.length; i += 1) {
    const child = node.children[i];
    if (isElement(child, "img")) {
      node.children.splice(i, 1);
      return child;
    }
    if (isElement(child, "a") || isElement(child, "p") || isElement(child, "figure") || isElement(child, "div")) {
      const nested = takeImage(child);
      if (nested) {
        if (!(child.children || []).some((item) => item.type !== "text" || String(item.value || "").trim())) {
          node.children.splice(i, 1);
        }
        return nested;
      }
    }
  }
  return null;
}

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function extractVenue(card) {
  const text = `${findKicker(card)} ${cardBodyText(card)}`;
  const venue = text.match(
    /\b(Abu Dhabi|UIUC|University of Illinois|iSchool|Center of Concern|Granada|Maine West|Research Park|CITL|GLOBE)\b/i,
  );
  return venue ? venue[1].replace(/\s+/g, " ").trim() : "";
}

function speakingMeta(card, title) {
  const episode = title.match(/^(Episode\s+\d+|Summer of AI Session)\b/i);
  if (episode) return episode[1];
  const date = extractDate(card, title);
  if (date) return date;
  return extractVenue(card);
}

function isVolunteerCard(card, title) {
  const label = `${title} ${card.properties?.["data-label"] || ""}`.toLowerCase();
  return /habitat|colegio|ovcdi|vice chancellor|salt & light|clean up|des plaines public library|center of concern|baptist ministries|city of des plaines|self-help closet|feed my starving|hana center|filter of hope|growing gap|vision 2025|community & service/.test(
    label,
  );
}

function wrapDetails(card, summaryKids, open = false) {
  const id = card.properties?.["data-anchor"] || findHeading(card)?.properties?.id;
  stripInnerIds(card, id);
  const details = el(
    "details",
    {
      className: ["journal-expand"],
      id,
      "data-anchor": id,
      "data-era": card.properties?.["data-era"],
      "data-kind": card.properties?.["data-kind"],
      "data-category": card.properties?.["data-category"],
      "data-label": card.properties?.["data-label"],
      ...(open ? { open: true } : {}),
    },
    [el("summary", {}, summaryKids), el("div", { className: ["journal-expand-body"] }, card.children || [])],
  );
  return details;
}

function educationResult(card) {
  const text = cardBodyText(card);
  const personal = text.match(/\bI [^.!?]{12,220}[.!?]/);
  return personal ? personal[0].trim() : "";
}

function toTimeline(card, { open = false, slug = "" } = {}) {
  const title = cardTitle(card);
  const kickers = findKickers(card);
  const dates = extractDate(card, title) || kickers.find((item) => /\d{4}/.test(item)) || "";
  const org = (kickers.find((item) => !/\d{4}/.test(item)) || title).split("·")[0].trim();
  const displayTitle =
    slug === "about/education" ? title.replace(/\s*\([^)]*\d{4}[^)]*\)\s*$/, "").trim() || title : title;
  const displayOrg =
    slug === "about/education" ? org.replace(/\s*\([^)]*\d{4}[^)]*\)\s*$/, "").trim() || org : org;
  const result = slug === "about/education" ? educationResult(card) : firstSentence(cardBodyText(card));
  const id = card.properties?.["data-anchor"] || findHeading(card)?.properties?.id;
  stripInnerIds(card, id);
  return el(
    "details",
    {
      className: ["timeline-entry"],
      id,
      "data-anchor": id,
      "data-era": card.properties?.["data-era"],
      "data-label": card.properties?.["data-label"] || org,
      ...(open ? { open: true } : {}),
    },
    [
      el("summary", {}, [
        el("span", { className: ["timeline-date", "date-label"] }, [{ type: "text", value: dates || "" }]),
        el("span", { className: ["timeline-card"] }, [
          el("span", { className: ["timeline-org"] }, [
            { type: "text", value: displayOrg === displayTitle ? displayTitle : `${displayTitle} · ${displayOrg}` },
          ]),
          result ? el("span", { className: ["timeline-result"] }, [{ type: "text", value: result }]) : null,
        ].filter(Boolean)),
      ]),
      el("div", { className: ["timeline-body"] }, card.children || []),
    ],
  );
}

function toSpeakingRow(card) {
  const title = cardTitle(card);
  const meta = speakingMeta(card, title);
  const heading =
    meta && title.toLowerCase().startsWith(meta.toLowerCase())
      ? title.slice(meta.length).replace(/^[:\s·-]+/, "").trim() || title
      : title;
  const showMeta = Boolean(meta) && meta.toLowerCase() !== title.toLowerCase();
  return wrapDetails(
    card,
    [
      showMeta ? el("span", { className: ["speaking-meta", "date-label"] }, [{ type: "text", value: meta }]) : null,
      el("span", { className: ["timeline-org"] }, [{ type: "text", value: heading }]),
    ].filter(Boolean),
    false,
  );
}

function collectCards(nodes) {
  const cards = [];
  const walk = (node) => {
    if (!node) return;
    if (classList(node).includes("entry-card") && !classList(node).includes("entry-card--person")) {
      cards.push(node);
      return;
    }
    (node.children || []).forEach(walk);
  };
  nodes.forEach(walk);
  return cards;
}

function replaceCarouselsWithGrids(nodes) {
  return nodes.map((node) => {
    if (classList(node).includes("site-carousel--resource") || classList(node).includes("site-carousel--food")) {
      const cards = [];
      const walk = (n) => {
        if (classList(n).includes("entry-card")) cards.push(n);
        else (n.children || []).forEach(walk);
      };
      walk(node);
      return el(
        "div",
        {
          className: [
            "resource-grid",
            classList(node).includes("site-carousel--food") ? "resource-grid--food" : "resource-grid--campus",
          ],
          "data-resource-grid": "true",
        },
        cards,
      );
    }
    if (node.children) node.children = replaceCarouselsWithGrids(node.children);
    return node;
  });
}

const RESOURCE_GROUPS = {
  "about/resources": [
    {
      id: "scholarships-and-leadership",
      title: "Scholarships and leadership",
      match: /illinois scholars program|illinois leadership center/i,
    },
    {
      id: "research-and-making",
      title: "Research, entrepreneurship, and making",
      match: /technology entrepreneurship|innovation studio|research park|office of undergraduate research|iventure/i,
    },
    {
      id: "campus-support",
      title: "Campus support and community",
      match:
        /university ymca|career center|diversity, equity|international education|jeffries|civic life|teaching and learning|education abroad|writer/i,
    },
  ],
};

function regroupResources(nodes, slug) {
  if (slug !== "about/resources") return nodes;
  const groups = RESOURCE_GROUPS[slug];
  const leftover = [];
  const grouped = groups.map((group) => ({ ...group, cards: [] }));
  const passthrough = [];

  const takeCard = (card) => {
    const title = cardTitle(card);
    const group = grouped.find((item) => item.match.test(title));
    if (group) {
      card.properties ||= {};
      card.properties["data-category"] = group.id;
      group.cards.push(card);
    } else leftover.push(card);
  };

  for (const node of nodes) {
    if (classList(node).includes("resource-grid--campus") || classList(node).includes("entry-mosaic")) {
      collectCards([node]).forEach(takeCard);
      continue;
    }
    if (classList(node).includes("entry-card") && /illinois scholars|leadership center|entrepreneurship|innovation studio|research park|ymca|career center|diversity|undergraduate research|iventure|international education|jeffries|civic life|teaching and learning|education abroad|writer/i.test(cardTitle(node))) {
      takeCard(node);
      continue;
    }
    passthrough.push(node);
  }

  const out = [];
  const lede = passthrough.filter((n) => classList(n).includes("page-lede"));
  out.push(...lede);
  for (const group of grouped) {
    if (!group.cards.length) continue;
    out.push(el("h2", { className: ["entry-group-label"], id: group.id }, [{ type: "text", value: group.title }]));
    out.push(el("div", { className: ["resource-grid"], "data-resource-grid": "true" }, group.cards));
  }
  const aiTools = [];
  const rest = [];
  for (const node of passthrough.filter((n) => !classList(n).includes("page-lede"))) {
    const title = cardTitle(node) || nodeText(node);
    if (/my favorite ai tools/i.test(title) && (isElement(node, "h2") || classList(node).includes("entry-group-label"))) {
      continue;
    }
    if (classList(node).includes("entry-card") && /duckduckgo|asta\.ai|gemini notebook/i.test(title)) {
      node.properties ||= {};
      node.properties["data-category"] = "ai-tools";
      aiTools.push(node);
      continue;
    }
    rest.push(node);
  }
  leftover.forEach((card) => {
    card.properties ||= {};
    card.properties["data-category"] = "ai-tools";
    aiTools.push(card);
  });
  if (aiTools.length) {
    out.push(el("h2", { className: ["entry-group-label"], id: "ai-tools" }, [{ type: "text", value: "My favorite AI tools" }]));
    out.push(el("div", { className: ["resource-grid"], "data-resource-grid": "true" }, aiTools));
  }
  out.push(...rest);
  return out;
}

function tagResourceCategories(nodes, slug) {
  if (slug !== "about/resources" && slug !== "initiatives/abroad/resources") return nodes;
  let category = "";
  const tag = (node) => {
    if (classList(node).includes("entry-card") || classList(node).includes("entry-block")) {
      node.properties ||= {};
      if (category) node.properties["data-category"] = node.properties["data-category"] || category;
    }
    (node.children || []).forEach(tag);
  };
  for (const node of nodes) {
    if (classList(node).includes("entry-group-label") || isElement(node, "h2")) {
      category = node.properties?.id || slugify(nodeText(node));
    }
    if (slug === "initiatives/abroad/resources" && classList(node).includes("entry-card")) {
      category = node.properties?.["data-anchor"] || slugify(cardTitle(node));
    }
    tag(node);
  }
  return nodes;
}

function unwrapAbroadResources(nodes, slug) {
  if (slug !== "initiatives/abroad/resources") return nodes;
  const out = [];
  for (const node of nodes) {
    if (!classList(node).includes("entry-card")) {
      out.push(node);
      continue;
    }
    const title = cardTitle(node);
    const id = node.properties?.["data-anchor"] || slugify(title);
    const category = id;
    const grid = (() => {
      let found = null;
      const walk = (n) => {
        if (found) return;
        if (classList(n).includes("resource-grid")) found = n;
        else (n.children || []).forEach(walk);
      };
      walk(node);
      return found;
    })();
    const extras = [];
    const collectExtras = (n) => {
      if (classList(n).includes("resource-grid") || classList(n).includes("entry-head")) return;
      if (isElement(n, "p") && nodeText(n).trim()) extras.push(n);
      else (n.children || []).forEach(collectExtras);
    };
    collectExtras(node);
    out.push(el("h2", { className: ["entry-group-label"], id }, [{ type: "text", value: title }]));
    out.push(...extras);
    if (grid) {
      (grid.children || []).forEach((card) => {
        card.properties ||= {};
        card.properties["data-category"] = category;
      });
      out.push(grid);
    }
  }
  return out;
}

function resourceCategories(nodes) {
  const seen = new Map();
  for (const node of nodes) {
    if (classList(node).includes("entry-group-label") || isElement(node, "h2")) {
      const id = node.properties?.id || slugify(nodeText(node));
      if (!/monday|tuesday|wednesday|thursday|friday|weekly-food|also-free-and-affordable/.test(id)) {
        seen.set(id, nodeText(node).trim());
      }
    }
  }
  if (!seen.size) {
    const walk = (node) => {
      const cat = node?.properties?.["data-category"];
      if (cat && !seen.has(cat)) seen.set(cat, cat.replace(/-/g, " "));
      (node.children || []).forEach(walk);
    };
    nodes.forEach(walk);
  }
  return [...seen.entries()];
}

function addResourceTools(nodes, slug) {
  if (slug !== "about/resources" && slug !== "initiatives/abroad/resources") return nodes;
  const categories = resourceCategories(nodes);
  const tools = el("div", { className: ["resource-tools"], "data-resource-tools": "true" }, [
    el("label", { className: ["sr-only"], for: "resource-search" }, [{ type: "text", value: "Search resources" }]),
    el("input", {
      id: "resource-search",
      className: ["resource-search"],
      type: "search",
      placeholder: "Search resources",
      "data-resource-search": "true",
    }),
    categories.length
      ? el(
          "div",
          {
            className: ["filter-bar"],
            role: "toolbar",
            "aria-label": "Resource categories",
            "data-filter-bar": "resources",
          },
          [
            el(
              "button",
              {
                type: "button",
                className: ["filter-bar-btn", "is-active"],
                "data-filter-value": "all",
                "aria-pressed": "true",
              },
              [{ type: "text", value: "All" }],
            ),
            ...categories.map(([id, label]) =>
              el(
                "button",
                { type: "button", className: ["filter-bar-btn"], "data-filter-value": id, "aria-pressed": "false" },
                [{ type: "text", value: label }],
              ),
            ),
          ],
        )
      : null,
  ].filter(Boolean));
  const ledeIndex = nodes.findIndex((n) => classList(n).includes("page-lede"));
  if (ledeIndex >= 0) {
    nodes.splice(ledeIndex + 1, 0, tools);
  } else {
    nodes.unshift(tools);
  }
  return nodes;
}

function labelCreditCards(nodes, slug) {
  if (slug !== "initiatives/abroad/resources") return nodes;
  const walk = (node) => {
    if (classList(node).includes("entry-card") || classList(node).includes("entry-block")) {
      const title = cardTitle(node) || nodeText(findHeading(node) || {});
      if (/chase sapphire|bank of america|capital one venture/i.test(title)) {
        node.children = [
          el("p", { className: ["credit-note"] }, [
            { type: "text", value: "Recommendation from my 2024 semester." },
          ]),
          ...(node.children || []),
        ];
      }
    }
    (node.children || []).forEach(walk);
  };
  nodes.forEach(walk);
  return nodes;
}

function abroadGallery(nodes, slug) {
  if (slug !== "initiatives/abroad") return nodes;
  const highlightStart = nodes.findIndex(
    (n) => classList(n).includes("entry-group-label") && /highlights/i.test(nodeText(n)),
  );
  if (highlightStart < 0) return nodes;
  const photos = [];
  let i = highlightStart + 1;
  while (i < nodes.length) {
    const node = nodes[i];
    const title = cardTitle(node);
    if (/cumulative reflection/i.test(title) || /bonus piece/i.test(title)) break;
    if (classList(node).includes("entry-card") || classList(node).includes("entry-mosaic")) {
      const cards = classList(node).includes("entry-mosaic") ? collectCards([node]) : [node];
      for (const card of cards) {
        const img = (() => {
          let found = null;
          const walk = (n) => {
            if (found) return;
            if (isElement(n, "img")) found = n;
            (n.children || []).forEach(walk);
          };
          walk(card);
          return found;
        })();
        if (!img) continue;
        const caption = cardTitle(card);
        img.properties ||= {};
        img.properties.alt = caption;
        const id = card.properties?.["data-anchor"] || findHeading(card)?.properties?.id;
        photos.push(
          el(
            "button",
            {
              type: "button",
              className: ["photo-gallery-item", "snapshot"],
              id,
              "data-anchor": id,
              "data-gallery-src": img.properties?.src,
              "data-gallery-alt": caption,
              "data-gallery-caption": caption,
            },
            [
              img,
              el("span", { className: ["photo-gallery-caption"] }, [{ type: "text", value: caption }]),
            ],
          ),
        );
      }
      i += 1;
      continue;
    }
    break;
  }
  if (photos.length < 10) return nodes;
  const gallery = el(
    "div",
    { className: ["photo-gallery"], "data-photo-gallery": "true", "aria-label": "Study abroad highlights" },
    photos,
  );
  const lightbox = el("div", { className: ["lightbox"], "data-lightbox": "true", hidden: true }, [
    el(
      "div",
      {
        className: ["lightbox-dialog"],
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "lightbox-caption",
        tabIndex: -1,
      },
      [
        el("button", { type: "button", className: ["lightbox-close"], "data-lightbox-close": "true", "aria-label": "Close photo" }, [
          { type: "text", value: "Close" },
        ]),
        el("img", { "data-lightbox-image": "true", alt: "" }),
        el("p", { className: ["lightbox-caption"], id: "lightbox-caption", "data-lightbox-caption": "true" }),
        el("div", { className: ["lightbox-nav"] }, [
          el("button", { type: "button", className: ["lightbox-prev"], "data-lightbox-prev": "true" }, [
            { type: "text", value: "Previous" },
          ]),
          el("button", { type: "button", className: ["lightbox-next"], "data-lightbox-next": "true" }, [
            { type: "text", value: "Next" },
          ]),
        ]),
      ],
    ),
  ]);
  nodes.splice(highlightStart + 1, i - highlightStart - 1, gallery, lightbox);

  const reflectionIndex = nodes.findIndex((n) => /cumulative reflection/i.test(cardTitle(n) || nodeText(n)));
  if (reflectionIndex >= 0 && classList(nodes[reflectionIndex]).includes("entry-card")) {
    const card = nodes[reflectionIndex];
    nodes[reflectionIndex] = wrapDetails(
      card,
      [el("span", { className: ["timeline-org"] }, [{ type: "text", value: "Read the full reflection" }])],
      false,
    );
    nodes[reflectionIndex].properties.className = [
      ...classList(nodes[reflectionIndex]),
      "reflection-expand",
    ];
  }
  return nodes;
}

function hobbiesLayout(nodes, slug) {
  if (slug !== "about/hobbies") return nodes;
  const groups = [];
  const walk = (node) => {
    if (classList(node).includes("entry-card--host")) groups.push(node);
    (node.children || []).forEach(walk);
  };
  nodes.forEach(walk);
  const selector = el(
    "div",
    { className: ["filter-bar"], role: "toolbar", "aria-label": "Involvement groups", "data-filter-bar": "hobbies" },
    [
      el("button", { type: "button", className: ["filter-bar-btn", "is-active"], "data-filter-value": "all", "aria-pressed": "true" }, [
        { type: "text", value: "All groups" },
      ]),
      ...groups.map((group) => {
        const id = group.properties?.["data-anchor"] || findHeading(group)?.properties?.id;
        return el(
          "button",
          { type: "button", className: ["filter-bar-btn"], "data-filter-value": id, "aria-pressed": "false" },
          [{ type: "text", value: cardTitle(group) }],
        );
      }),
    ],
  );

  const convertPeople = (node) => {
    if (classList(node).includes("entry-card--person")) {
      const heading = findHeading(node);
      if (heading && heading.tagName === "h2") heading.tagName = "h3";
    }
    if (classList(node).includes("entry-people")) {
      node.properties.className = [...new Set([...classList(node), "person-grid"])];
    }
    (node.children || []).forEach(convertPeople);
  };
  nodes.forEach(convertPeople);

  const ledeIndex = nodes.findIndex((n) => classList(n).includes("page-lede") || classList(n).includes("era-divider"));
  if (ledeIndex >= 0) nodes.splice(ledeIndex, 0, selector);
  else nodes.unshift(selector);
  return nodes;
}

function projectLayout(nodes, slug) {
  if (slug !== "initiatives/projects") return nodes;
  const out = [];
  let bucket = [];
  const flush = (era) => {
    if (!bucket.length) return;
    const projects = [];
    const volunteers = [];
    for (const card of bucket) {
      const title = cardTitle(card);
      const volunteer = isVolunteerCard(card, title);
      card.properties ||= {};
      card.properties["data-kind"] = volunteer ? "volunteer" : "project";
      const date = extractDate(card, title);
      const thumb = volunteer ? null : takeImage(card);
      const details = wrapDetails(
        card,
        [
          thumb
            ? el("span", { className: ["project-thumb", "snapshot"] }, [thumb])
            : null,
          date ? el("span", { className: ["speaking-meta", "date-label"] }, [{ type: "text", value: date }]) : null,
          el("span", { className: ["timeline-org"] }, [{ type: "text", value: title }]),
          el("span", { className: ["timeline-result"] }, [{ type: "text", value: firstSentence(cardBodyText(card)) }]),
        ].filter(Boolean),
        false,
      );
      details.properties["data-kind"] = volunteer ? "volunteer" : "project";
      details.properties["data-era"] = card.properties["data-era"] || era;
      if (volunteer) volunteers.push(details);
      else projects.push(details);
    }
    if (projects[0]) {
      projects[0].properties.className = [...classList(projects[0]), "entry-card--featured"];
    }
    const eraKey = era || "all";
    out.push(
      el(
        "div",
        {
          className: ["filter-bar"],
          role: "toolbar",
          "aria-label": "Filter projects and volunteer work",
          "data-filter-bar": `projects-${eraKey}`,
        },
        [
          el("button", { type: "button", className: ["filter-bar-btn", "is-active"], "data-filter-value": "all", "aria-pressed": "true" }, [
            { type: "text", value: "All" },
          ]),
          el("button", { type: "button", className: ["filter-bar-btn"], "data-filter-value": "project", "aria-pressed": "false" }, [
            { type: "text", value: "Projects" },
          ]),
          el("button", { type: "button", className: ["filter-bar-btn"], "data-filter-value": "volunteer", "aria-pressed": "false" }, [
            { type: "text", value: "Volunteer work" },
          ]),
        ],
      ),
    );
    if (projects.length) out.push(el("div", { className: ["project-grid"], "data-project-grid": eraKey }, projects));
    if (volunteers.length) out.push(el("div", { className: ["volunteer-grid"], "data-volunteer-grid": eraKey }, volunteers));
    bucket = [];
  };

  let era = "";
  for (const node of nodes) {
    if (classList(node).includes("era-divider")) {
      flush(era);
      era = node.properties?.["data-era-divider"] || "";
      out.push(node);
      continue;
    }
    if (classList(node).includes("entry-group-label")) {
      flush(era);
      out.push(node);
      continue;
    }
    if (classList(node).includes("entry-card") || classList(node).includes("entry-mosaic")) {
      if (classList(node).includes("entry-mosaic")) bucket.push(...collectCards([node]));
      else bucket.push(node);
      continue;
    }
    flush(era);
    out.push(node);
  }
  flush(era);
  return out;
}

function timelineLayout(nodes, slug) {
  if (slug !== "initiatives/work" && slug !== "about/education") return nodes;
  let opened = false;
  const convert = (node) => {
    if (classList(node).includes("entry-card") && !classList(node).includes("entry-card--person")) {
      const title = cardTitle(node);
      const haystack = `${title} ${findKicker(node)} ${nodeText(node)}`;
      const open =
        !opened &&
        ((slug === "initiatives/work" && /capgemini invent/i.test(haystack)) || slug === "about/education");
      if (open) opened = true;
      return toTimeline(node, { open, slug });
    }
    if (node.children) node.children = node.children.map(convert);
    return node;
  };
  const converted = nodes.map(convert);
  const wrapRuns = [];
  let run = [];
  const flush = () => {
    if (!run.length) return;
    wrapRuns.push(el("div", { className: ["timeline"] }, run));
    run = [];
  };
  for (const node of converted) {
    if (classList(node).includes("timeline-entry")) run.push(node);
    else if (
      classList(node).includes("entry-mosaic") &&
      (node.children || []).every((child) => classList(child).includes("timeline-entry"))
    ) {
      // Mosaic wrappers would lay timeline entries out as a grid; keep one continuous rail.
      run.push(...node.children);
    } else {
      flush();
      wrapRuns.push(node);
    }
  }
  flush();
  return wrapRuns;
}

function speakingLayout(nodes, slug) {
  if (slug !== "initiatives/speaking" && slug !== "initiatives/speaking/citl") return nodes;
  return nodes.map((node) => {
    if (classList(node).includes("entry-card")) {
      const row = toSpeakingRow(node);
      row.properties.className = ["journal-expand", "speaking-row"];
      return row;
    }
    if (node.children) node.children = speakingLayout(node.children, slug);
    return node;
  });
}

function travelsLayout(nodes, slug) {
  if (slug !== "initiatives/travels") return nodes;
  const cleaned = nodes.filter((node) => {
    if (!classList(node).includes("page-lede")) return true;
    return !/newest first/i.test(nodeText(node));
  });
  // The map header links here; the list itself starts right below, so no second jump link.
  const firstCard = cleaned.findIndex(
    (n) => classList(n).includes("entry-card") || classList(n).includes("entry-mosaic") || classList(n).includes("era-divider"),
  );
  if (firstCard >= 0) {
    cleaned.splice(firstCard, 0, el("div", { id: "country-list", className: ["anchor-target"] }));
  }
  return cleaned;
}

function leadershipLongform(nodes, slug) {
  if (!slug.startsWith("initiatives/leadership/") || slug === "initiatives/leadership") return nodes;
  const convert = (node) => {
    if (classList(node).includes("entry-card")) {
      node.properties.className = [...classList(node), "longform-card"];
    }
    (node.children || []).forEach(convert);
  };
  nodes.forEach(convert);
  return nodes;
}

export function rehypeJournalLayout() {
  return (tree, file) => {
    const slug = pageSlugFromFile(file);
    let nodes = tree.children || [];
    nodes = replaceCarouselsWithGrids(nodes);
    nodes = regroupResources(nodes, slug);
    nodes = tagResourceCategories(nodes, slug);
    nodes = addResourceTools(nodes, slug);
    nodes = labelCreditCards(nodes, slug);
    nodes = abroadGallery(nodes, slug);
    nodes = hobbiesLayout(nodes, slug);
    nodes = projectLayout(nodes, slug);
    nodes = timelineLayout(nodes, slug);
    nodes = speakingLayout(nodes, slug);
    nodes = travelsLayout(nodes, slug);
    nodes = leadershipLongform(nodes, slug);
    nodes = unwrapAbroadResources(nodes, slug);
    if (slug === "initiatives/abroad/resources") {
      nodes = tagResourceCategories(nodes, slug);
      nodes = addResourceTools(
        nodes.filter((node) => !classList(node).includes("resource-tools")),
        slug,
      );
    }
    tree.children = nodes;
  };
}
