export function pageSlugFromFile(file) {
  const fromMatter =
    file?.data?.astro?.frontmatter?.slug ??
    file?.data?.slug ??
    file?.data?.meta?.slug;
  if (fromMatter) return String(fromMatter);
  const candidates = [file?.path, file?.history?.[0], file?.dirname].filter(Boolean).map(String);
  for (const raw of candidates) {
    const norm = raw.replace(/\\/g, "/");
    const fromContent = norm.match(/(?:^|\/)content\/pages\/(.+?)\/index\.md$/i);
    if (fromContent) return fromContent[1];
    const fromInitiatives = norm.match(/(?:^|\/)initiatives\/(.+?)\/index\.md$/i);
    if (fromInitiatives) return `initiatives/${fromInitiatives[1]}`;
  }
  return "";
}
