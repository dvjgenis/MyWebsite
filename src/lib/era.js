/** Shared era labels and page lists for post-college vs Illinois grouping. */

export const ERA_NOW = "now";
export const ERA_COLLEGE = "college";

export const ERA_NOW_LABEL = "After Illinois, 2026 to present";
export const ERA_COLLEGE_LABEL = "At Illinois, 2022 to 2026";
export const ERA_GRADUATION_LABEL = "Graduated Illinois, May 2026";
export const COLLEGE_ONLY_NOTE = "From my time at Illinois.";

export const ERA_NOW_ID = "after-illinois";
export const ERA_COLLEGE_ID = "at-illinois";
export const ERA_GRADUATION_ID = "graduated-illinois-may-2026";

/** Mixed pages: group items by `<!-- era: now|college -->` and show era headings. */
export const ERA_GROUP_PAGES = new Set([
  "initiatives/work",
  "initiatives/projects",
  "initiatives/speaking",
  "about/hobbies",
]);

/** Travels: one graduation divider between post-May 2026 trips and earlier ones. */
export const ERA_TRAVELS_PAGE = "initiatives/travels";

export const ERA_PAGES = new Set([...ERA_GROUP_PAGES, ERA_TRAVELS_PAGE]);

/** Pages whose entries are entirely from Illinois; show a note under the title. */
export const COLLEGE_ONLY_PAGES = new Set([
  "initiatives/abroad",
  "initiatives/leadership",
  "about/resources",
]);

export function parseEraValue(value) {
  const match = String(value || "").match(/era:\s*(now|college)/i);
  return match ? match[1].toLowerCase() : null;
}

export function eraDividerHast(label, id) {
  return {
    type: "element",
    tagName: "div",
    properties: {
      className: ["era-divider"],
      "data-era-divider": id,
    },
    children: [
      {
        type: "element",
        tagName: "span",
        properties: { className: ["era-divider-line"], "aria-hidden": "true" },
        children: [],
      },
      {
        type: "element",
        tagName: "h2",
        properties: { className: ["era-divider-label"], id },
        children: [{ type: "text", value: label }],
      },
      {
        type: "element",
        tagName: "span",
        properties: { className: ["era-divider-line"], "aria-hidden": "true" },
        children: [],
      },
    ],
  };
}
