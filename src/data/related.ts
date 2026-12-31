export interface RelatedLink {
  title: string;
  href: string;
}

export const relatedBySlug: Record<string, RelatedLink[]> = {
  "initiatives/projects": [
    { title: "HarmonyForge at ISMIR 2026", href: "/initiatives/speaking/#harmonyforge-at-ismir-2026-late-breaking-demo" },
    { title: "Work Experience", href: "/initiatives/work/" },
  ],
  "initiatives/speaking": [
    { title: "HarmonyForge project", href: "/initiatives/projects/#harmonyforge-glass-box-satb-co-creative-system" },
    { title: "CITL Student Quick Takes series", href: "/initiatives/speaking/citl/" },
  ],
  "initiatives/speaking/citl": [
    { title: "Speaking Engagements", href: "/initiatives/speaking/" },
    { title: "CITL on Resources I Love", href: "/about/resources/#center-for-innovation-in-teaching-and-learning" },
  ],
  "initiatives/abroad": [
    { title: "Spain on Travels", href: "/initiatives/travels/#spain-january-may-2024" },
    { title: "Abroad Resources", href: "/initiatives/abroad/resources/" },
  ],
  "initiatives/abroad/resources": [
    { title: "Study Abroad", href: "/initiatives/abroad/" },
    { title: "Spain on Travels", href: "/initiatives/travels/#spain-january-may-2024" },
  ],
  "initiatives/travels": [
    { title: "Study Abroad", href: "/initiatives/abroad/" },
    { title: "Spain semester", href: "/initiatives/travels/#spain-january-may-2024" },
  ],
  "initiatives/work": [
    { title: "Volunteerism and Projects", href: "/initiatives/projects/" },
    { title: "Education", href: "/about/education/" },
  ],
  "about/education": [
    { title: "Work Experience", href: "/initiatives/work/" },
    { title: "Study Abroad", href: "/initiatives/abroad/" },
  ],
  "about/hobbies": [
    { title: "Background essays", href: "/about/background/" },
    { title: "Speaking Engagements", href: "/initiatives/speaking/" },
  ],
  "about/resources": [
    { title: "Hobbies and Involvements", href: "/about/hobbies/" },
    { title: "Leadership Certification", href: "/initiatives/leadership/" },
  ],
  "about/background": [
    { title: "About Me", href: "/about/" },
    { title: "Hobbies and Involvements", href: "/about/hobbies/" },
  ],
  "initiatives/leadership": [
    { title: "Recognitions and Certifications", href: "/initiatives/awards/" },
    { title: "Cumulative Reflection", href: "/initiatives/leadership/cumulative-reflection/" },
  ],
  "initiatives/awards": [
    { title: "Leadership Certification", href: "/initiatives/leadership/" },
    { title: "Work Experience", href: "/initiatives/work/" },
  ],
  "initiatives/leadership/personal-development-plan": [
    { title: "Leadership Certification", href: "/initiatives/leadership/" },
    { title: "Cumulative Reflection", href: "/initiatives/leadership/cumulative-reflection/" },
  ],
  "initiatives/leadership/cumulative-reflection": [
    { title: "Personal Development Plan", href: "/initiatives/leadership/personal-development-plan/" },
    { title: "Leadership Certification", href: "/initiatives/leadership/" },
  ],
  "initiatives/leadership/trainings": [
    { title: "Leadership Certification", href: "/initiatives/leadership/" },
    { title: "I-Programs", href: "/initiatives/leadership/i-programs/" },
  ],
  "initiatives/leadership/i-programs": [
    { title: "Trainings and Workshops", href: "/initiatives/leadership/trainings/" },
    { title: "Leadership Certification", href: "/initiatives/leadership/" },
  ],
  "initiatives/leadership/team-experiences": [
    { title: "Work Experience", href: "/initiatives/work/" },
    { title: "Leadership Certification", href: "/initiatives/leadership/" },
  ],
  "initiatives/leadership/coursework": [
    { title: "Leadership Certification", href: "/initiatives/leadership/" },
    { title: "Education", href: "/about/education/" },
  ],
  "initiatives/leadership/certificate-coach": [
    { title: "Leadership Certification", href: "/initiatives/leadership/" },
    { title: "Personal Development Plan", href: "/initiatives/leadership/personal-development-plan/" },
  ],
};
