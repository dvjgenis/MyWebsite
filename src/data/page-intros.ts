/** Short intros taken from existing page copy. Used when frontmatter descriptions were truncated. */
export const pageIntros: Record<string, string> = {
  "initiatives/leadership/i-programs":
    "The Rolls-Royce Innovation program hones skills in innovation, creativity, and diverse problem-solving techniques.",
  "initiatives/leadership/personal-development-plan":
    "I personally define leadership as the ability to influence a group and collaborate towards a shared goal that nurtures personal growth and a sense of service among its members.",
};

export function introFor(slug: string, description?: string) {
  if (pageIntros[slug]) return pageIntros[slug];
  if (!description) return "";
  if (description.endsWith("This ") || description.endsWith("unders") || description.length === 220) {
    return description.replace(/\s+\S*$/, "").trim();
  }
  return description;
}
