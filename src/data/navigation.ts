export interface NavItem {
  label: string;
  href: string;
  children?: NavItem[];
}

export const site = {
  name: "Dulf Vincent Genis",
  tagline: "Building reliable data systems around human needs.",
  description:
    "In these pages, I highlight my technical engineering projects, global volunteer initiatives, and leadership experiences alongside my speaking engagements.",
  url: "https://dulfvincent.com",
  social: {
    instagram: "https://instagram.com/dv.gen14",
    linkedin: "https://linkedin.com/in/dvgenis",
    blinq: "https://blinq.me/NYe3XvCtUDzP",
  },
  currentRole: {
    kicker: "Now",
    title: "Forward Deployed Engineer",
    company: "Capgemini Invent",
    href: "/initiatives/work/",
    companyHref: "https://www.capgemini.com/us-en/",
  },
} as const;

/** Ensure trailing slash for Astro static routes (except home). */
export function withSlash(href: string): string {
  if (href === "/" || href.endsWith("/")) return href;
  return `${href}/`;
}

const leadershipNav: NavItem = {
  label: "Leadership Certification",
  href: "/initiatives/leadership/",
  children: [
    { label: "Personal Development Plan", href: "/initiatives/leadership/personal-development-plan/" },
    { label: "Trainings & Workshops", href: "/initiatives/leadership/trainings/" },
    { label: "I-Programs", href: "/initiatives/leadership/i-programs/" },
    { label: "Team Experiences", href: "/initiatives/leadership/team-experiences/" },
    { label: "Leadership Coursework", href: "/initiatives/leadership/coursework/" },
    { label: "Leadership Certificate Coach", href: "/initiatives/leadership/certificate-coach/" },
    { label: "Cumulative Reflection", href: "/initiatives/leadership/cumulative-reflection/" },
  ],
};

export const navigation: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "About Me",
    href: "/about/",
    children: [
      { label: "Background", href: "/about/background/" },
      { label: "Education", href: "/about/education/" },
      { label: "Hobbies & Involvements", href: "/about/hobbies/" },
      { label: "Resources I Love", href: "/about/resources/" },
    ],
  },
  { label: "Work", href: "/initiatives/work/" },
  {
    label: "Initiatives",
    href: "/initiatives/",
    children: [
      { label: "Work Experience", href: "/initiatives/work/" },
      { label: "Volunteerism & Projects", href: "/initiatives/projects/" },
      {
        label: "Speaking Engagements",
        href: "/initiatives/speaking/",
        children: [{ label: "CITL Student Quick Takes series", href: "/initiatives/speaking/citl/" }],
      },
      {
        label: "Study Abroad",
        href: "/initiatives/abroad/",
        children: [{ label: "Abroad Resources", href: "/initiatives/abroad/resources/" }],
      },
      {
        label: "Recognitions & Certifications",
        href: "/initiatives/awards/",
        children: [leadershipNav],
      },
      { label: "Travels", href: "/initiatives/travels/" },
    ],
  },
  { label: "Contact", href: "/contact/" },
];

export const aboutHubCards = [
  {
    slug: "about/background",
    title: "Background",
    desc: "Spotlighting the first half of my life in the Philippines and adapting to life in the United States as an immigrant.",
  },
  {
    slug: "about/education",
    title: "Education",
    desc: "From the Philippines to the iSchool at Illinois.",
  },
  {
    slug: "about/hobbies",
    title: "Hobbies & Involvements",
    desc: "Showcasing the various avenues where I express both my professional skillset and personal passions.",
  },
  {
    slug: "about/resources",
    title: "Resources I Love",
    desc: "An outlet to showcase and share resources that have been instrumental in various facets of my pursuits.",
  },
];

export const initiativesHubCards = [
  {
    slug: "initiatives/work",
    title: "Work Experience",
    desc: "Showcasing my varied professional background",
  },
  {
    slug: "initiatives/projects",
    title: "Volunteerism & Projects",
    desc: "Highlighting my contributions to volunteerism and community organizing.",
  },
  {
    slug: "initiatives/speaking",
    title: "Speaking Engagements",
    desc: "Demonstrating proficiency in public speaking and opportunities",
  },
  {
    slug: "initiatives/abroad",
    title: "Study Abroad",
    desc: "Putting a Spotlight on My Learning Venture in Granada, Spain",
  },
  {
    slug: "initiatives/awards",
    title: "Recognitions & Certifications",
    desc: "Recognitions, scholarships, and certifications earned along the way",
  },
  {
    slug: "initiatives/travels",
    title: "Travels",
    desc: "Stories and snapshots from places I have been",
  },
];

export const initiativesHubCardsWithLeadership = [
  ...initiativesHubCards.slice(0, 5),
  {
    slug: "initiatives/leadership",
    title: "Leadership Certification",
    desc: "Illinois Leadership Center journey, competencies, and reflection.",
  },
  initiativesHubCards[5],
];

export const leadershipHubCards = [
  { slug: "initiatives/leadership/personal-development-plan", title: "Personal Development Plan" },
  { slug: "initiatives/leadership/trainings", title: "Trainings & Workshops" },
  { slug: "initiatives/leadership/i-programs", title: "I-Programs" },
  { slug: "initiatives/leadership/team-experiences", title: "Team Experiences" },
  { slug: "initiatives/leadership/coursework", title: "Leadership Coursework" },
  { slug: "initiatives/leadership/certificate-coach", title: "Leadership Certificate Coach" },
  { slug: "initiatives/leadership/cumulative-reflection", title: "Cumulative Reflection" },
];

type SiblingItem = { slug: string; title: string };

const siblingGroups: { parent: { label: string; href: string }; items: SiblingItem[] }[] = [
  { parent: { label: "About Me", href: "/about/" }, items: aboutHubCards.map(({ slug, title }) => ({ slug, title })) },
  {
    parent: { label: "Initiatives", href: "/initiatives/" },
    items: initiativesHubCards.map(({ slug, title }) => ({ slug, title })),
  },
  { parent: { label: "Leadership Certification", href: "/initiatives/leadership/" }, items: leadershipHubCards },
  {
    parent: { label: "Speaking Engagements", href: "/initiatives/speaking/" },
    items: [{ slug: "initiatives/speaking/citl", title: "CITL Student Quick Takes series" }],
  },
  {
    parent: { label: "Study Abroad", href: "/initiatives/abroad/" },
    items: [{ slug: "initiatives/abroad/resources", title: "Abroad Resources" }],
  },
];

/** Breadcrumb parent + section label for every content page (mirrors src/pages/). */
export const pageCrumbs: Record<string, { label: string; href: string; section: string }> = {
  "about/background": { label: "About Me", href: "/about/", section: "Background" },
  "about/education": { label: "About Me", href: "/about/", section: "Education" },
  "about/hobbies": { label: "About Me", href: "/about/", section: "Hobbies & Involvements" },
  "about/resources": { label: "About Me", href: "/about/", section: "Resources I Love" },
  "initiatives/work": { label: "Initiatives", href: "/initiatives/", section: "Work Experience" },
  "initiatives/projects": { label: "Initiatives", href: "/initiatives/", section: "Volunteerism & Projects" },
  "initiatives/speaking": { label: "Initiatives", href: "/initiatives/", section: "Speaking Engagements" },
  "initiatives/speaking/citl": {
    label: "Speaking Engagements",
    href: "/initiatives/speaking/",
    section: "CITL Student Quick Takes series",
  },
  "initiatives/leadership": {
    label: "Recognitions & Certifications",
    href: "/initiatives/awards/",
    section: "Leadership Certification",
  },
  "initiatives/travels": { label: "Initiatives", href: "/initiatives/", section: "Travels" },
  "initiatives/leadership/personal-development-plan": {
    label: "Leadership Certification",
    href: "/initiatives/leadership/",
    section: "Personal Development Plan",
  },
  "initiatives/leadership/trainings": {
    label: "Leadership Certification",
    href: "/initiatives/leadership/",
    section: "Trainings & Workshops",
  },
  "initiatives/leadership/i-programs": {
    label: "Leadership Certification",
    href: "/initiatives/leadership/",
    section: "I-Programs",
  },
  "initiatives/leadership/team-experiences": {
    label: "Leadership Certification",
    href: "/initiatives/leadership/",
    section: "Team Experiences",
  },
  "initiatives/leadership/coursework": {
    label: "Leadership Certification",
    href: "/initiatives/leadership/",
    section: "Leadership Coursework",
  },
  "initiatives/leadership/certificate-coach": {
    label: "Leadership Certification",
    href: "/initiatives/leadership/",
    section: "Leadership Certificate Coach",
  },
  "initiatives/leadership/cumulative-reflection": {
    label: "Leadership Certification",
    href: "/initiatives/leadership/",
    section: "Cumulative Reflection",
  },
  "initiatives/abroad": { label: "Initiatives", href: "/initiatives/", section: "Study Abroad" },
  "initiatives/abroad/resources": { label: "Study Abroad", href: "/initiatives/abroad/", section: "Abroad Resources" },
  "initiatives/awards": { label: "Initiatives", href: "/initiatives/", section: "Recognitions & Certifications" },
};

export function getSiblings(slug: string) {
  for (const group of siblingGroups) {
    const index = group.items.findIndex((item) => item.slug === slug);
    if (index === -1) continue;
    const prev = group.items[index - 1];
    const next = group.items[index + 1];
    return {
      parent: group.parent,
      prev: prev ? { title: prev.title, href: `/${prev.slug}/` } : undefined,
      next: next ? { title: next.title, href: `/${next.slug}/` } : undefined,
    };
  }
  return {};
}

/** Flat list for search / sitemap helpers */
export const allRoutes: { title: string; href: string; section?: string }[] = [
  { title: "Home", href: "/" },
  { title: "About Me", href: "/about/", section: "About Me" },
  { title: "Background", href: "/about/background/", section: "About Me" },
  { title: "Education", href: "/about/education/", section: "About Me" },
  { title: "Hobbies & Involvements", href: "/about/hobbies/", section: "About Me" },
  { title: "Resources I Love", href: "/about/resources/", section: "About Me" },
  { title: "Initiatives", href: "/initiatives/", section: "Initiatives" },
  { title: "Work Experience", href: "/initiatives/work/", section: "Initiatives" },
  { title: "Volunteerism & Projects", href: "/initiatives/projects/", section: "Initiatives" },
  { title: "Speaking Engagements", href: "/initiatives/speaking/", section: "Initiatives" },
  { title: "CITL Student Quick Takes series", href: "/initiatives/speaking/citl/", section: "Speaking" },
  { title: "Travels", href: "/initiatives/travels/", section: "Initiatives" },
  { title: "Leadership Certification", href: "/initiatives/leadership/", section: "Recognitions & Certifications" },
  {
    title: "Personal Development Plan",
    href: "/initiatives/leadership/personal-development-plan/",
    section: "Leadership",
  },
  { title: "Trainings & Workshops", href: "/initiatives/leadership/trainings/", section: "Leadership" },
  { title: "I-Programs", href: "/initiatives/leadership/i-programs/", section: "Leadership" },
  { title: "Team Experiences", href: "/initiatives/leadership/team-experiences/", section: "Leadership" },
  { title: "Leadership Coursework", href: "/initiatives/leadership/coursework/", section: "Leadership" },
  {
    title: "Leadership Certificate Coach",
    href: "/initiatives/leadership/certificate-coach/",
    section: "Leadership",
  },
  {
    title: "Cumulative Reflection",
    href: "/initiatives/leadership/cumulative-reflection/",
    section: "Leadership",
  },
  { title: "Study Abroad", href: "/initiatives/abroad/", section: "Initiatives" },
  { title: "Abroad Resources", href: "/initiatives/abroad/resources/", section: "Study Abroad" },
  { title: "Recognitions & Certifications", href: "/initiatives/awards/", section: "Initiatives" },
  { title: "Contact", href: "/contact/" },
];

export const essayRoutes: { title: string; href: string; section?: string }[] = [
  { title: "Do It Scared: Closing Out 2026", href: "/about/background/do-it-scared-closing-out-2026/", section: "Background" },
  { title: "The Dual Cost of Filipino Resiliency", href: "/about/background/the-dual-cost-of-filipino-resiliency/", section: "Background" },
  { title: "Rest", href: "/about/background/rest/", section: "Background" },
  { title: "The Art of Uncalculating", href: "/about/background/the-art-of-uncalculating/", section: "Background" },
  { title: "The Data Gardener", href: "/about/background/the-data-gardener/", section: "Background" },
  { title: "Does Innovation Actually Make Things Easier?", href: "/about/background/does-innovation-actually-make-things-easier/", section: "Background" },
  { title: "Hidden Royalty", href: "/about/background/hidden-royalty/", section: "Background" },
  { title: "Why LLMs CANNOT Replace Human Therapists", href: "/about/background/why-llms-cannot-replace-human-therapists/", section: "Background" },
  { title: "The Quiet Resurrection", href: "/about/background/the-quiet-resurrection/", section: "Background" },
  { title: "Innovation vs. Regulation", href: "/about/background/innovation-vs-regulation/", section: "Background" },
  { title: "Panic, Anxiety, and Depression", href: "/about/background/panic-anxiety-and-depression/", section: "Background" },
  { title: "Navigating Diversity through Immigration", href: "/about/background/navigating-diversity-through-immigration/", section: "Background" },
  { title: "History as a Guide to Modern Living Part 1", href: "/about/background/history-as-a-guide-to-modern-living-part-1/", section: "Background" },
  { title: "A Musical Journey Through Identity and Culture", href: "/about/background/a-musical-journey-through-identity-and-culture/", section: "Background" },
  { title: "Rooted in Two Worlds", href: "/about/background/rooted-in-two-worlds/", section: "Background" },
];

allRoutes.push(...essayRoutes);

const leadershipSurpriseSkip = leadershipHubCards
  .filter(({ slug }) => slug !== "initiatives/leadership/cumulative-reflection")
  .map(({ slug }) => `/${slug}/`);

const surpriseSkip = new Set([
  "/",
  "/about/",
  "/initiatives/",
  ...leadershipSurpriseSkip,
  ...essayRoutes.map((route) => route.href),
]);

/** Content pages Surprise Me can land on — skip hubs and leadership certification milestones. */
export const surpriseRoutes = allRoutes
  .filter((route) => !surpriseSkip.has(route.href))
  .map((route) => route.href);

/**
 * Google Sites hyphenated paths → rebuilt routes.
 * Include slash variants so both live URLs and trailing-slash links resolve.
 */
export const googleSitesRedirects: Record<string, string> = {
  "/home": "/",
  "/about-me": "/about/",
  "/about-me/background": "/about/background/",
  "/about-me/education": "/about/education/",
  "/about-me/hobbies-involvements": "/about/hobbies/",
  "/about-me/resources-i-love": "/about/resources/",
  "/initiatives/work-experience": "/initiatives/work/",
  "/initiatives/volunteerism-projects": "/initiatives/projects/",
  "/initiatives/speaking-engagements": "/initiatives/speaking/",
  "/initiatives/speaking-engagements/citl-student-quick-takes-series": "/initiatives/speaking/citl/",
  "/initiatives/leadership-certification": "/initiatives/leadership/",
  "/initiatives/leadership-certification/personal-development-plan":
    "/initiatives/leadership/personal-development-plan/",
  "/initiatives/leadership-certification/trainings-workshops": "/initiatives/leadership/trainings/",
  "/initiatives/leadership-certification/i-programs": "/initiatives/leadership/i-programs/",
  "/initiatives/leadership-certification/team-experiences": "/initiatives/leadership/team-experiences/",
  "/initiatives/leadership-certification/leadership-coursework": "/initiatives/leadership/coursework/",
  "/initiatives/leadership-certification/leadership-certificate-coach":
    "/initiatives/leadership/certificate-coach/",
  "/initiatives/leadership-certification/cumulative-reflection":
    "/initiatives/leadership/cumulative-reflection/",
  "/initiatives/leadership/community-development-liaison": "/initiatives/leadership/",
  "/initiatives/leadership/technology-commercialization": "/initiatives/leadership/",
  "/initiatives/leadership-certification/community-development-liaison": "/initiatives/leadership/",
  "/initiatives/leadership-certification/technology-commercialization-certification":
    "/initiatives/leadership/",
  "/initiatives/study-abroad": "/initiatives/abroad/",
  "/initiatives/study-abroad/abroad-resources": "/initiatives/abroad/resources/",
  "/initiatives/scholarships-awards": "/initiatives/awards/",
  "/timeline": "/",
};
