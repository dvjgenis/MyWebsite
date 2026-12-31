export type AwardType = "Award" | "Scholarship" | "Certification" | "Recognition";
export type AwardSectionId = "certifications" | "illinois" | "high-school";

export interface AwardItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  /** ISO date used only for newest-first sorting within a section. */
  sortDate: string;
  type: AwardType;
  section: AwardSectionId;
  description: string;
  image?: string;
  imageAlt?: string;
  imageFit?: "cover" | "contain";
  link?: string;
  linkLabel?: string;
}

export const awardSections: { id: AwardSectionId; title: string; filterLabel: string }[] = [
  { id: "certifications", title: "Certifications", filterLabel: "Certifications" },
  { id: "illinois", title: "At Illinois, 2022 to 2026", filterLabel: "Illinois" },
  { id: "high-school", title: "High School, Maine West", filterLabel: "High School" },
];

export const awards: AwardItem[] = [
  {
    id: "claude-developer-foundations",
    title: "Claude Certified Developer – Foundations",
    issuer: "Anthropic",
    year: "2026",
    sortDate: "2026-12-15",
    type: "Certification",
    section: "certifications",
    description:
      "In December 2026, I earned Anthropic's Claude Certified Developer – Foundations credential. It covers building and shipping production applications and agents on Claude, using the Claude API, Claude Code, custom tools and MCP servers, along with evals, debugging, and context engineering. The certification also stresses using AI responsibly, which has been central to my work since my research at Illinois.",
    image: "/images/initiatives/awards/anthropic-claude.png",
    imageAlt: "Anthropic and Claude logos",
    imageFit: "contain",
    link: "https://www.credly.com/org/anthropic/badge/claude-certified-developer-foundations",
    linkLabel: "View Credly badge",
  },
  {
    id: "claude-associate-foundations",
    title: "Claude Certified Associate – Foundations",
    issuer: "Anthropic",
    year: "2026",
    sortDate: "2026-12-14",
    type: "Certification",
    section: "certifications",
    description:
      "In December 2026, I earned Anthropic's Claude Certified Associate – Foundations credential. It focuses on the client-facing side of the work, such as choosing the right Claude products and models, evaluating and refining output, and putting Claude to work in everyday business workflows. Together with the Developer credential, it matches how I work as a Forward Deployed Engineer at Capgemini Invent, where I build AI solutions and help client teams adopt them.",
    image: "/images/initiatives/awards/anthropic-claude.png",
    imageAlt: "Anthropic and Claude logos",
    imageFit: "contain",
    link: "https://www.credly.com/org/anthropic/badge/claude-certified-associate-foundations",
    linkLabel: "View Credly badge",
  },
  {
    id: "ilc-leadership-certification",
    title: "ILC Leadership Certification",
    issuer: "Illinois Leadership Center",
    year: "2024",
    sortDate: "2024-12-01",
    type: "Certification",
    section: "certifications",
    description:
      "I completed the Illinois Leadership Center Certificate Program at the University of Illinois Urbana-Champaign, a structured path in self-management, interpersonal skills, and organizational leadership. The program included the Donaldson Leadership Retreat, LeaderShape, I-Programs, coursework, and coaching. I started as soon as I arrived on campus, after Illinois Scholars Program coordinator Cecilia Vaughn-Guy encouraged me to enroll.",
    image: "/images/initiatives/awards/illinois-leadership-center.jpg",
    imageAlt: "Illinois Leadership Center logo",
    imageFit: "contain",
    link: "/initiatives/leadership/",
    linkLabel: "See the certification journey",
  },
  {
    id: "exploratory-excellence",
    title: "Exploratory Excellence Award",
    issuer: "University of Illinois Division of Exploratory Studies",
    year: "2026",
    sortDate: "2026-10-02",
    type: "Award",
    section: "illinois",
    description:
      "The Division of Exploratory Studies at the University of Illinois Urbana-Champaign selected me for the 2026 Exploratory Excellence Award for exceptional curiosity, self-reflection, and initiative. As a recipient, my name is added to the perpetual plaques in the EXP lobby.",
    image: "/images/initiatives/awards/cca1597bffac0afabe951c71096c711d.png",
    imageAlt: "Explore logo for the Division of Exploratory Studies",
    imageFit: "contain",
    link: "https://explore.illinois.edu/awards/",
    linkLabel: "Division awards",
  },
  {
    id: "igi-photo-contest",
    title: "IGI Photo Contest Finalist",
    issuer: "Illinois Global Institute",
    year: "2024-25",
    sortDate: "2025-04-01",
    type: "Recognition",
    section: "illinois",
    description:
      "My photograph, Barracks in Auschwitz-Birkenau Concentration Camp, Poland, was a 2024-2025 finalist in the Illinois Global Institute Photo Contest in the Social Problems or Conflict category. I took the image during my study abroad visit to the camps, and IGI selected it to hold space for the lives lost there.",
    image: "/images/initiatives/awards/adc93641052619fa85a923504f017529.png",
    imageAlt: "Barracks in Auschwitz-Birkenau Concentration Camp, Poland",
    imageFit: "cover",
  },
  {
    id: "ilc-eportfolio",
    title: "ILC Outstanding ePortfolio Award",
    issuer: "Illinois Leadership Center",
    year: "2024",
    sortDate: "2024-12-15",
    type: "Award",
    section: "illinois",
    description:
      "I received the Illinois Leadership Center Outstanding ePortfolio Award for the fall 2024 cohort. The award recognized the portfolio I built while completing the Leadership Certificate Program.",
    image: "/images/initiatives/awards/illinois-leadership-center.jpg",
    imageAlt: "Illinois Leadership Center logo",
    imageFit: "contain",
  },
  {
    id: "i4i-iip-scholarship",
    title: "I4I & IIP Scholarship",
    issuer: "University of Illinois Study Abroad",
    year: "2023",
    sortDate: "2023-11-01",
    type: "Scholarship",
    section: "illinois",
    description:
      "I received the I4I and IIP Scholarship from University of Illinois Study Abroad, which supports students from diverse backgrounds as they pursue international study. I was selected through a process that emphasized academic excellence and a scored essay.",
    image: "/images/initiatives/awards/177855ba3f8fb66c7202adfe39dc343f.jpg",
    imageAlt: "Study abroad scholarship recognition",
    imageFit: "cover",
  },
  {
    id: "bailey-scholarship",
    title: "Fred S. Bailey Scholarship",
    issuer: "University YMCA / University of Illinois",
    year: "2022",
    sortDate: "2022-09-01",
    type: "Scholarship",
    section: "illinois",
    description:
      "I received the Fred S. Bailey Scholarship, which supports University of Illinois students dedicated to service and community impact. I was chosen from a competitive pool for my passion and thoughtfulness, as recognized by community leaders, educators, and university faculty and staff.",
    image: "/images/initiatives/awards/c327ca81945ebb9c34bd77fa538eddfe.jpg",
    imageAlt: "Fred S. Bailey Scholarship recognition",
    imageFit: "cover",
  },
  {
    id: "abbott-scholarship",
    title: "Clara Abbott Foundation Scholarship",
    issuer: "Clara Abbott Foundation",
    year: "2022",
    sortDate: "2022-08-15",
    type: "Scholarship",
    section: "illinois",
    description:
      "I received the Clara Abbott Foundation Scholarship, which supports children of Abbott employees based on financial need. The foundation awards scholarships to about 2,000 students each year across universities and trade schools.",
    image: "/images/initiatives/awards/clara-abbott-foundation.png",
    imageAlt: "Clara Abbott Foundation logo",
    imageFit: "contain",
  },
  {
    id: "fresenius-scholarship",
    title: "Fresenius Medical Care Scholarship",
    issuer: "Fresenius Medical Care",
    year: "2022",
    sortDate: "2022-08-01",
    type: "Scholarship",
    section: "illinois",
    description:
      "I received the Fresenius Medical Care Scholarship, a grant that supports medical and scientific education. I was honored to be recognized by an organization focused on healthcare education and medical technology.",
    image: "/images/initiatives/awards/6b9abdad97358cc6db2f565cbf7c2345.jpg",
    imageAlt: "Fresenius Medical Care Scholarship recognition",
    imageFit: "cover",
  },
  {
    id: "joel-daube-scholarship",
    title: "Joel Daube Memorial Scholarship",
    issuer: "Maine West music department",
    year: "2021-2023",
    sortDate: "2023-05-01",
    type: "Scholarship",
    section: "high-school",
    description:
      "I received the Joel Daube Memorial Scholarship, established by Joel's parents and the Maine West music staff to honor exceptional musical performance, kindness, leadership, and character. The scholarship was awarded across 2021, 2022, and 2023.",
    image: "/images/initiatives/awards/643ec40cf8df11559094f78a952fc8f0.jpg",
    imageAlt: "Joel Daube Memorial Scholarship recognition",
    imageFit: "cover",
  },
  {
    id: "illinois-state-scholar",
    title: "Illinois State Scholar",
    issuer: "Illinois Student Assistance Commission",
    year: "2022-23",
    sortDate: "2022-06-20",
    type: "Recognition",
    section: "high-school",
    description:
      "I was named a 2022-23 Illinois State Scholar for exceptional standardized test scores and class rank. The distinction recognizes students in the top ten percent of graduates from Illinois high schools.",
    image: "/images/initiatives/awards/0529c6ba00ee23b693357ebefe6dc9a8.jpg",
    imageAlt: "Illinois State Scholar recognition",
    imageFit: "cover",
  },
  {
    id: "ilmea-all-state",
    title: "ILMEA All-State Honors Chorus",
    issuer: "Illinois Music Education Association",
    year: "2022",
    sortDate: "2022-06-10",
    type: "Recognition",
    section: "high-school",
    description:
      "I earned a place in the ILMEA All-State Honors Chorus after auditioning with students in grades 10-12. It was my first and final year in choir, during my senior year at Maine West, and I was honored to represent my school and community at the state level.",
    image: "/images/initiatives/awards/25f35b0d8438e44bb29be9bb92a38f83.jpg",
    imageAlt: "ILMEA All-State Honors Chorus recognition",
    imageFit: "cover",
  },
  {
    id: "senior-service-award",
    title: "Senior Service Award",
    issuer: "Maine West High School",
    year: "2022",
    sortDate: "2022-05-25",
    type: "Award",
    section: "high-school",
    description:
      "I received the Maine West Senior Service Award for hours spent serving my school, Des Plaines, and the wider community. As a Community Development Liaison for District 207, I partnered with groups such as Abbott Molecular, the Des Plaines Public Library, and the Des Plaines Food Pantry.",
    image: "/images/initiatives/awards/248bc7ceac02fe3aea627f546b34f95d.jpg",
    imageAlt: "Senior Service Award recognition",
    imageFit: "cover",
  },
  {
    id: "good-will-award",
    title: "Good Will Award",
    issuer: "Maine West High School",
    year: "2022",
    sortDate: "2022-05-20",
    type: "Award",
    section: "high-school",
    description:
      "I received a Maine West Good Will Award, given to seniors who foster goodwill and community spirit. Staff nominated candidates, and students voted for recipients who modeled acceptance, integrity, respect, kindness, and sportsmanship.",
    image: "/images/initiatives/awards/7f5ade242b1ada4334a29bbfa73a7026.jpg",
    imageAlt: "Good Will Award recognition",
    imageFit: "cover",
  },
  {
    id: "arion-award",
    title: "Arion Award",
    issuer: "Maine West High School chorus",
    year: "2022",
    sortDate: "2022-05-15",
    type: "Award",
    section: "high-school",
    description:
      "I received the Arion Award, a chorus honor established in 1948 for junior and senior students who excel academically and contribute to their communities. I earned it through my work in chorus and my service beyond the classroom.",
    image: "/images/initiatives/awards/8fedad3c56cc52b8290f7f892be0ee81.jpg",
    imageAlt: "Arion Award recognition",
    imageFit: "cover",
  },
  {
    id: "dar-good-citizen",
    title: "DAR Good Citizen Award",
    issuer: "Daughters of the American Revolution",
    year: "2022",
    sortDate: "2022-05-10",
    type: "Award",
    section: "high-school",
    description:
      "I received the DAR Good Citizen Award, which recognizes dependability, service, leadership, and patriotism. Teachers and peers selected recipients for their commitment to home, school, and community.",
    image: "/images/initiatives/awards/dar-good-citizen.jpg",
    imageAlt: "Daughters of the American Revolution seal",
    imageFit: "contain",
  },
  {
    id: "district-207-best",
    title: "District 207's Best",
    issuer: "Maine Township High School District 207",
    year: "2022",
    sortDate: "2022-05-05",
    type: "Award",
    section: "high-school",
    description:
      "I was named one of District 207's Best for exceptional advancements in community service. Teachers nominated students, and an executive committee selected honorees who were recognized by the Board of Education.",
    image: "/images/initiatives/awards/d97a392b23c624e7394909abbb304f41.jpg",
    imageAlt: "District 207's Best recognition",
    imageFit: "cover",
  },
  {
    id: "fine-arts-scholarship",
    title: "Extraordinary Merit in Fine Arts Scholarship",
    issuer: "Des Plaines History Center",
    year: "2022",
    sortDate: "2022-04-15",
    type: "Scholarship",
    section: "high-school",
    description:
      "I received the Des Plaines History Center Extraordinary Merit in Fine Arts Scholarship in 2022. The award recognized exceptional merit in the fine arts, and I was named among that year's recipients.",
    image: "/images/initiatives/awards/dcb7e6693b87fb8bdd7cfa7989702cb9.jpg",
    imageAlt: "Extraordinary Merit in Fine Arts Scholarship recognition",
    imageFit: "cover",
  },
  {
    id: "orchestra-award",
    title: "National School Orchestra Award",
    issuer: "Maine West High School orchestra",
    year: "2022",
    sortDate: "2022-04-01",
    type: "Award",
    section: "high-school",
    description:
      "I received the National School Orchestra Award, the highest recognition for a high school orchestra member. It acknowledged my musical work in the ensemble and my contributions to the group.",
    image: "/images/initiatives/awards/377d78f0b7bfb54c40c587f6976b863b.jpg",
    imageAlt: "National School Orchestra Award recognition",
    imageFit: "cover",
  },
  {
    id: "ambassador-award",
    title: "InnerView Ambassador Award",
    issuer: "InnerView",
    year: "2022",
    sortDate: "2022-03-15",
    type: "Recognition",
    section: "high-school",
    description:
      "I received the InnerView Ambassador Award for completing at least 100 hours across 12 or more service activities. The recognition honors students who connect local service with the United Nations Global Goals.",
    image: "/images/initiatives/awards/c8ad1f2b690b7857301e54760e1f16d5.jpg",
    imageAlt: "InnerView Ambassador Award recognition",
    imageFit: "cover",
  },
  {
    id: "ilmea-district-7",
    title: "ILMEA District 7 Chorus",
    issuer: "Illinois Music Education Association",
    year: "2022",
    sortDate: "2022-01-20",
    type: "Recognition",
    section: "high-school",
    description:
      "I was selected for the ILMEA District 7 Chorus after auditioning with students in grades 10-12. The district festival was the path that led toward All-State and Honors Chorus.",
    image: "/images/initiatives/awards/e2d067d7a0409bf2ea229b5daa1309a3.jpg",
    imageAlt: "ILMEA District 7 Chorus recognition",
    imageFit: "cover",
  },
];

export function awardsForSection(section: AwardSectionId): AwardItem[] {
  return awards
    .filter((award) => award.section === section)
    .sort((a, b) => b.sortDate.localeCompare(a.sortDate) || a.title.localeCompare(b.title));
}
