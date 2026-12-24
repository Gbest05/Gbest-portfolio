export type ProjectCategory =
  | "All"
  | "Graphics Design"
  | "Web Development"
  | "AI Films"
  | "Branding"
  | "Creative Experiments";

export interface ExpertiseArea {
  readonly id: string;
  readonly index: string;
  readonly code: string;
  readonly title: string;
  readonly tagline: string;
  readonly description: string;
  readonly accentToken: "primary" | "secondary" | "ivory" | "accent";
  readonly skills: readonly string[];
}

export interface ProjectSlot {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly category: Exclude<ProjectCategory, "All">;
  readonly tags: readonly Exclude<ProjectCategory, "All">[];
  readonly formatLabel: string;
  readonly summary: string;
  readonly placeholderNote: string;
  readonly recommendedAspect: string;
  /**
   * Drop a real image path (e.g. "/assets/projects/brand-system.webp") here
   * when final media is ready. Leaving this undefined renders the bespoke
   * architectural placeholder artboard.
   */
  readonly imageSrc?: string;
  readonly imageAlt?: string;
  readonly featured?: boolean;
  readonly accentToken: "primary" | "secondary" | "accent";
}

export interface StudioTool {
  readonly id: string;
  readonly monogram: string;
  readonly name: string;
  readonly group: "Design" | "Web Engineering" | "AI & Cinema";
  readonly role: string;
  readonly accentToken: "primary" | "secondary" | "accent";
}

export interface SocialPlaceholder {
  readonly id: string;
  readonly label: string;
  readonly handlePlaceholder: string;
  /**
   * Replace `null` with your real profile URL (e.g. "https://instagram.com/...")
   * when ready to publish.
   */
  readonly href: string | null;
}

export const ABOUT_CONTENT = {
  eyebrow: "ABOUT THE PRACTICE",
  headline: "Where visual direction, modern code and AI cinema converge.",
  lead: "GBEST STUDIO is a multidisciplinary creative practice uniting graphics design, web development, creative technology and AI filmmaking into cohesive digital work.",
  paragraphs: [
    "Every project begins with visual clarity—whether shaping a brand identity, structuring a poster layout, or art-directing a frame. Design is treated as an architectural system where typography, contrast and composition carry meaning before a single line of code is written.",
    "From there, engineering and emerging creative technology turn static concepts into living experiences. Combining full-stack web craft with AI-assisted storytelling and filmmaking opens space for interactive portfolios, modern web platforms and cinematic narratives that feel unmistakably authored.",
  ],
  pillars: [
    {
      index: "01",
      title: "Visual Craft",
      detail: "Disciplined typography, brand systems and editorial layouts.",
    },
    {
      index: "02",
      title: "Web Engineering",
      detail: "Responsive, performant interfaces built on modern web foundations.",
    },
    {
      index: "03",
      title: "AI Storytelling",
      detail: "Character-driven AI cinema and experimental creative workflows.",
    },
  ],
} as const;

export const EXPERTISE_AREAS: readonly ExpertiseArea[] = [
  {
    id: "graphics-design",
    index: "01",
    code: "VIS / 01",
    title: "Graphics Design",
    tagline: "Identity Systems & Print Clarity",
    description:
      "Structured visual communication built for immediate recognition across print, digital campaigns and cohesive brand touchpoints.",
    accentToken: "primary",
    skills: [
      "Brand identity",
      "Flyer and poster design",
      "Social media graphics",
      "Visual communication",
    ],
  },
  {
    id: "web-development",
    index: "02",
    code: "ENG / 02",
    title: "Web Development",
    tagline: "Full-Stack Foundations & Modern UI",
    description:
      "Clean, responsive websites and web applications engineered from semantic markup and relational databases through modern React architectures.",
    accentToken: "secondary",
    skills: [
      "HTML",
      "CSS",
      "JavaScript",
      "PHP",
      "MySQL",
      "React and modern web development",
    ],
  },
  {
    id: "creative-technology",
    index: "03",
    code: "SYS / 03",
    title: "Creative Technology",
    tagline: "Interactive Systems & AI Workflows",
    description:
      "Bridging design intent with real-time browser experiences, motion systems and experimental AI-assisted production pipelines.",
    accentToken: "ivory",
    skills: [
      "AI-powered creative workflows",
      "Digital experiences",
      "Interactive interfaces",
      "Creative experimentation",
    ],
  },
  {
    id: "ai-filmmaking",
    index: "04",
    code: "FLM / 04",
    title: "AI Filmmaking",
    tagline: "Narrative Direction & Generative Cinema",
    description:
      "Combining directorial pacing, character continuity and AI-generated video production to craft compelling visual stories.",
    accentToken: "accent",
    skills: [
      "AI movie production",
      "Cinematic storytelling",
      "Character development",
      "AI-generated video production",
    ],
  },
] as const;

export const PROJECT_CATEGORIES: readonly ProjectCategory[] = [
  "All",
  "Graphics Design",
  "Web Development",
  "AI Films",
  "Branding",
  "Creative Experiments",
] as const;

/**
 * Curated portfolio gallery slots ready to receive authentic GBEST STUDIO work.
 * No client projects, metrics, or awards are invented. Update `imageSrc`, `title`,
 * and `summary` when real project assets are supplied.
 */
export const PROJECT_SLOTS: readonly ProjectSlot[] = [
  {
    id: "slot-branding-identity",
    code: "PRJ — 01",
    title: "Brand Identity Showcase Slot",
    category: "Branding",
    tags: ["Branding", "Graphics Design"],
    formatLabel: "IDENTITY SYSTEM · PLACEHOLDER",
    summary:
      "Reserved hero gallery slot for a signature brand identity presentation—logo construction, colour architecture and real-world applications.",
    placeholderNote:
      "Supply a 16:10 cover image in public/assets/projects/ and update src/lib/portfolio-data.ts.",
    recommendedAspect: "16:10 Landscape",
    accentToken: "primary",
    featured: true,
  },
  {
    id: "slot-web-platform",
    code: "PRJ — 02",
    title: "Modern Web Experience Slot",
    category: "Web Development",
    tags: ["Web Development"],
    formatLabel: "WEB INTERFACE · PLACEHOLDER",
    summary:
      "Reserved showcase slot for a responsive website or full-stack web application built with React, Next.js, PHP or MySQL.",
    placeholderNote:
      "Supply a desktop/mobile UI preview in public/assets/projects/ when ready.",
    recommendedAspect: "16:10 Landscape",
    accentToken: "secondary",
  },
  {
    id: "slot-ai-cinema",
    code: "PRJ — 03",
    title: "AI Short Film Feature Slot",
    category: "AI Films",
    tags: ["AI Films"],
    formatLabel: "CINEMATIC STILL · PLACEHOLDER",
    summary:
      "Reserved widescreen frame for an original AI movie production highlighting character development, visual pacing and generative cinematography.",
    placeholderNote:
      "Supply a 16:9 film still or poster frame in public/assets/projects/.",
    recommendedAspect: "16:9 Cinema Frame",
    accentToken: "accent",
  },
  {
    id: "slot-graphics-poster",
    code: "PRJ — 04",
    title: "Poster & Campaign Graphics Slot",
    category: "Graphics Design",
    tags: ["Graphics Design"],
    formatLabel: "PRINT & SOCIAL · PLACEHOLDER",
    summary:
      "Reserved editorial slot for flyer design, event posters and high-impact social media graphics crafted in CorelDRAW and Canva.",
    placeholderNote:
      "Supply poster or social campaign artwork in public/assets/projects/.",
    recommendedAspect: "4:3 Editorial",
    accentToken: "primary",
  },
  {
    id: "slot-creative-experiment",
    code: "PRJ — 05",
    title: "Interactive Creative Tech Study Slot",
    category: "Creative Experiments",
    tags: ["Creative Experiments", "Web Development"],
    formatLabel: "R&D PROTOTYPE · PLACEHOLDER",
    summary:
      "Reserved laboratory slot for interactive WebGL interfaces, motion studies and AI-powered creative workflow prototypes.",
    placeholderNote:
      "Supply a prototype capture or interactive demo link when available.",
    recommendedAspect: "16:10 Landscape",
    accentToken: "secondary",
  },
  {
    id: "slot-brand-collateral",
    code: "PRJ — 06",
    title: "Visual Identity & Collateral Slot",
    category: "Branding",
    tags: ["Branding", "Graphics Design"],
    formatLabel: "BRAND COLLATERAL · PLACEHOLDER",
    summary:
      "Reserved slot for packaging mockups, typography guidelines and multi-channel brand communication assets.",
    placeholderNote:
      "Supply brand collateral imagery in public/assets/projects/.",
    recommendedAspect: "4:3 Editorial",
    accentToken: "accent",
  },
] as const;

export const STUDIO_TOOLS: readonly StudioTool[] = [
  {
    id: "coreldraw",
    monogram: "CD",
    name: "CorelDRAW",
    group: "Design",
    role: "Precision vector identity, print layouts & poster production",
    accentToken: "primary",
  },
  {
    id: "canva",
    monogram: "CV",
    name: "Canva",
    group: "Design",
    role: "Rapid social systems, campaign templates & visual decks",
    accentToken: "primary",
  },
  {
    id: "html",
    monogram: "H5",
    name: "HTML",
    group: "Web Engineering",
    role: "Accessible semantic document structure & web standards",
    accentToken: "secondary",
  },
  {
    id: "css",
    monogram: "C3",
    name: "CSS",
    group: "Web Engineering",
    role: "Responsive grids, custom design tokens & fluid choreography",
    accentToken: "secondary",
  },
  {
    id: "javascript",
    monogram: "JS",
    name: "JavaScript",
    group: "Web Engineering",
    role: "Interactive browser experiences, motion & client logic",
    accentToken: "primary",
  },
  {
    id: "php",
    monogram: "PHP",
    name: "PHP",
    group: "Web Engineering",
    role: "Server-side web engineering & dynamic application backends",
    accentToken: "secondary",
  },
  {
    id: "mysql",
    monogram: "SQL",
    name: "MySQL",
    group: "Web Engineering",
    role: "Structured relational schemas & reliable data persistence",
    accentToken: "secondary",
  },
  {
    id: "react",
    monogram: "RX",
    name: "React",
    group: "Web Engineering",
    role: "Modular component architectures & reactive user interfaces",
    accentToken: "secondary",
  },
  {
    id: "nextjs",
    monogram: "NX",
    name: "Next.js",
    group: "Web Engineering",
    role: "Full-stack App Router delivery, SEO & performance optimization",
    accentToken: "primary",
  },
  {
    id: "ai-filmmaking-tools",
    monogram: "AI",
    name: "AI Filmmaking Tools",
    group: "AI & Cinema",
    role: "Character continuity, generative video & cinematic storytelling",
    accentToken: "accent",
  },
] as const;

/**
 * Contact & social configuration.
 * Intentional placeholders only — replace with real email and profile URLs
 * before production launch.
 */
export const STUDIO_CONTACT_CONFIG = {
  heading: "Let’s create something purposeful together.",
  collaborationMessage:
    "Available for selected brand identity work, modern web development, creative technology prototypes and AI film collaborations. Share a brief outline of your vision to start the conversation.",
  emailPlaceholder: "your-email@placeholder.domain",
  emailConfigured: false,
  locationPlaceholder: "Location / Timezone · To Be Added",
  socials: [
    {
      id: "instagram",
      label: "Instagram",
      handlePlaceholder: "Add Instagram URL",
      href: null,
    },
    {
      id: "behance",
      label: "Behance",
      handlePlaceholder: "Add Behance URL",
      href: null,
    },
    {
      id: "github",
      label: "GitHub",
      handlePlaceholder: "Add GitHub URL",
      href: null,
    },
    {
      id: "youtube",
      label: "YouTube",
      handlePlaceholder: "Add YouTube URL",
      href: null,
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handlePlaceholder: "Add LinkedIn URL",
      href: null,
    },
  ] as readonly SocialPlaceholder[],
} as const;
