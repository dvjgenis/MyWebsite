function expandForHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  const target = document.getElementById(id) || document.querySelector(`[data-anchor="${CSS.escape(id)}"]`);
  if (!target) return;
  let node = target;
  while (node) {
    if (node.tagName === "DETAILS") node.open = true;
    node = node.parentElement;
  }
  target.querySelectorAll?.("details").forEach((details) => {
    if (details.contains(target) || target.contains(details)) details.open = true;
  });
  const details = target.closest("details") || (target.tagName === "DETAILS" ? target : target.querySelector("details"));
  if (details) details.open = true;
  requestAnimationFrame(() => {
    target.scrollIntoView({ block: "start" });
  });
}

function bindFilters() {
  document.querySelectorAll("[data-filter-bar]").forEach((bar) => {
    if (!(bar instanceof HTMLElement) || bar.dataset.ready === "true") return;
    bar.dataset.ready = "true";
    const name = bar.getAttribute("data-filter-bar") || "";
    bar.addEventListener("click", (event) => {
      const button = event.target instanceof Element ? event.target.closest("[data-filter-value]") : null;
      if (!(button instanceof HTMLElement)) return;
      const value = button.getAttribute("data-filter-value") || "all";
      bar.querySelectorAll("[data-filter-value]").forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", active ? "true" : "false");
      });
      if (name.startsWith("projects-")) {
        const grids = [];
        let node = bar.nextElementSibling;
        while (node && !node.matches("[data-filter-bar], .era-divider")) {
          if (node.matches("[data-project-grid], [data-volunteer-grid]")) grids.push(node);
          node = node.nextElementSibling;
        }
        grids.forEach((grid) => {
          grid.querySelectorAll("[data-kind]").forEach((card) => {
            if (!(card instanceof HTMLElement)) return;
            const kind = card.getAttribute("data-kind");
            card.toggleAttribute("hidden", value !== "all" && kind !== value);
          });
        });
      }
      if (name === "hobbies") {
        document.querySelectorAll(".entry-card--host").forEach((host) => {
          if (!(host instanceof HTMLElement)) return;
          const id = host.getAttribute("data-anchor");
          host.toggleAttribute("hidden", value !== "all" && id !== value);
        });
      }
      if (name === "resources") {
        const tools = bar.closest("[data-resource-tools]");
        if (tools instanceof HTMLElement) tools.dataset.category = value;
        applyResourceFilters();
      }
    });
  });
}

function applyResourceFilters() {
  const input = document.querySelector("[data-resource-search]");
  const tools = document.querySelector("[data-resource-tools]");
  const q = input instanceof HTMLInputElement ? input.value.trim().toLowerCase() : "";
  const category = tools instanceof HTMLElement ? tools.dataset.category || "all" : "all";
  document.querySelectorAll("[data-resource-grid] .entry-card, .resource-grid .entry-card, .entry-block").forEach((card) => {
    if (!(card instanceof HTMLElement)) return;
    const text = card.textContent?.toLowerCase() || "";
    const cardCategory = card.getAttribute("data-category") || "";
    const matchesQuery = !q || text.includes(q);
    const inFood = Boolean(card.closest(".resource-grid--food"));
    const matchesCategory = inFood || category === "all" || cardCategory === category;
    card.toggleAttribute("hidden", !(matchesQuery && matchesCategory));
  });
}

function bindResourceSearch() {
  const input = document.querySelector("[data-resource-search]");
  if (!(input instanceof HTMLInputElement) || input.dataset.ready === "true") return;
  input.dataset.ready = "true";
  input.addEventListener("input", applyResourceFilters);
}

function bindYoutube() {
  document.querySelectorAll("[data-youtube-play]").forEach((button) => {
    if (!(button instanceof HTMLElement) || button.dataset.ready === "true") return;
    button.dataset.ready = "true";
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-youtube-play");
      const wrap = button.closest(".youtube-embed");
      if (!id || !(wrap instanceof HTMLElement)) return;
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?enablejsapi=1&autoplay=1`;
      iframe.title = "YouTube video";
      iframe.tabIndex = -1;
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      wrap.dataset.allowFocus = "true";
      wrap.replaceChildren(iframe);
    });
  });
}

function bindGallery() {
  const gallery = document.querySelector("[data-photo-gallery], [data-essay-gallery]");
  const lightbox = document.querySelector("[data-lightbox]");
  if (!(gallery instanceof HTMLElement) || !(lightbox instanceof HTMLElement)) return;
  if (gallery.dataset.ready === "true") return;
  gallery.dataset.ready = "true";
  const items = [...gallery.querySelectorAll("[data-gallery-src]")];
  const image = lightbox.querySelector("[data-lightbox-image]");
  const caption = lightbox.querySelector("[data-lightbox-caption]");
  const dialog = lightbox.querySelector(".lightbox-dialog");
  let index = 0;
  let lastFocus = null;

  const show = (next) => {
    index = (next + items.length) % items.length;
    const item = items[index];
    if (!(item instanceof HTMLElement) || !(image instanceof HTMLImageElement)) return;
    image.src = item.getAttribute("data-gallery-src") || "";
    image.alt = item.getAttribute("data-gallery-alt") || "";
    if (caption) caption.textContent = item.getAttribute("data-gallery-caption") || "";
  };

  const open = (next) => {
    lastFocus = document.activeElement;
    show(next);
    lightbox.hidden = false;
    document.body.classList.add("nav-open");
    if (dialog instanceof HTMLElement) dialog.focus();
  };

  const close = () => {
    lightbox.hidden = true;
    document.body.classList.remove("nav-open");
    if (lastFocus instanceof HTMLElement) lastFocus.focus();
  };

  items.forEach((item, i) => {
    item.addEventListener("click", () => open(i));
  });
  lightbox.querySelector("[data-lightbox-close]")?.addEventListener("click", close);
  lightbox.querySelector("[data-lightbox-prev]")?.addEventListener("click", () => show(index - 1));
  lightbox.querySelector("[data-lightbox-next]")?.addEventListener("click", () => show(index + 1));
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) close();
  });
  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
    if (event.key === "Tab" && dialog instanceof HTMLElement) {
      const focusable = [...dialog.querySelectorAll("button, [href], [tabindex]:not([tabindex='-1'])")].filter(
        (el) => el instanceof HTMLElement && !el.hasAttribute("disabled"),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

function bindEssayRedirect() {
  const mapNode = document.querySelector("[data-essay-hash-map]");
  if (!(mapNode instanceof HTMLElement)) return;
  let map = {};
  try {
    map = JSON.parse(mapNode.getAttribute("data-essay-hash-map") || "{}");
  } catch {
    map = {};
  }
  const id = decodeURIComponent(location.hash.slice(1));
  if (id && map[id]) location.replace(map[id]);
}

const railObservers = [];
const railProgress = new WeakMap();
let railTick = 0;
let railListening = false;
let railLooping = false;

function markerCenterY(entry) {
  const rect = entry.getBoundingClientRect();
  const marker = getComputedStyle(entry, "::before");
  const top = Number.parseFloat(marker.top) || 0;
  const height = Number.parseFloat(marker.height) || 8;
  return rect.top + top + height / 2;
}

function readLineY() {
  const header = document.querySelector("header, .site-header");
  const headerH = header instanceof HTMLElement ? header.getBoundingClientRect().height : 58;
  return Math.max(headerH + 64, window.innerHeight * 0.36);
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function ensureTimelineRail(timeline) {
  if (timeline.dataset.railReady === "true") return;
  timeline.dataset.railReady = "true";
  const rail = document.createElement("div");
  rail.className = "timeline-rail";
  rail.setAttribute("aria-hidden", "true");
  rail.innerHTML = '<span class="timeline-rail-trail"></span><span class="timeline-rail-dot"></span>';
  timeline.prepend(rail);
  timeline.addEventListener("toggle", scheduleRailUpdate, true);
}

function layoutTimelineRail(timeline) {
  const rail = timeline.querySelector(":scope > .timeline-rail");
  const entries = [...timeline.querySelectorAll(":scope > .timeline-entry")];
  if (!rail || !entries.length) return null;
  const bounds = timeline.getBoundingClientRect();
  const first = markerCenterY(entries[0]);
  const last = markerCenterY(entries[entries.length - 1]);
  const top = first - bounds.top;
  const height = Math.max(last - first, 1);
  rail.style.top = `${top}px`;
  rail.style.height = `${height}px`;
  rail.style.bottom = "auto";
  return { entries, first, last };
}

function updateTimelineRails() {
  railTick = 0;
  if (prefersReducedMotion()) {
    railLooping = false;
    return;
  }
  const timelines = document.querySelectorAll(".timeline");
  const readY = readLineY();
  let animating = false;
  timelines.forEach((timeline) => {
    if (!(timeline instanceof HTMLElement)) return;
    const layout = layoutTimelineRail(timeline);
    if (!layout) return;
    const span = layout.last - layout.first;
    const raw = span <= 1 ? (readY >= layout.first ? 1 : 0) : (readY - layout.first) / span;
    const target = Math.min(1, Math.max(0, raw));
    const current = railProgress.get(timeline) ?? target;
    const next = current + (target - current) * 0.18;
    const progress = Math.abs(target - next) < 0.0015 ? target : next;
    railProgress.set(timeline, progress);
    timeline.style.setProperty("--timeline-progress", progress.toFixed(4));
    const travelerY = layout.first + progress * Math.max(span, 0);
    layout.entries.forEach((entry) => {
      entry.classList.toggle("is-arrived", markerCenterY(entry) <= travelerY + 5);
    });
    if (progress !== target) animating = true;
  });
  railLooping = animating;
  if (animating) scheduleRailUpdate();
}

function scheduleRailUpdate() {
  if (railTick) return;
  railTick = requestAnimationFrame(updateTimelineRails);
}

function bindTimelineRails() {
  railObservers.splice(0).forEach((observer) => observer.disconnect());
  if (prefersReducedMotion()) return;
  const timelines = [...document.querySelectorAll(".timeline")];
  if (!timelines.length) return;
  timelines.forEach((timeline) => {
    if (!(timeline instanceof HTMLElement)) return;
    ensureTimelineRail(timeline);
    const observer = new ResizeObserver(scheduleRailUpdate);
    observer.observe(timeline);
    railObservers.push(observer);
  });
  if (!railListening) {
    railListening = true;
    window.addEventListener("scroll", scheduleRailUpdate, { passive: true });
    window.addEventListener("resize", scheduleRailUpdate, { passive: true });
  }
  scheduleRailUpdate();
}

export function bindSiteUi() {
  bindEssayRedirect();
  expandForHash();
  bindFilters();
  bindResourceSearch();
  bindYoutube();
  bindGallery();
  bindTimelineRails();
}

if (typeof window !== "undefined") {
  bindSiteUi();
  document.addEventListener("astro:page-load", bindSiteUi);
  window.addEventListener("hashchange", expandForHash);
}
