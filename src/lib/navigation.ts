export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly href: `#${string}`;
  readonly index: string;
  readonly isContactCta?: boolean;
}

/**
 * Ordered to match the exact top-to-bottom section flow on the page
 * so active navigation states progress strictly left-to-right on scroll.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  { id: "home", label: "HOME", href: "#home", index: "01" },
  { id: "about", label: "ABOUT", href: "#about", index: "02" },
  { id: "expertise", label: "EXPERTISE", href: "#expertise", index: "03" },
  { id: "work", label: "WORK", href: "#work", index: "04" },
  {
    id: "contact",
    label: "CONTACT",
    href: "#contact",
    index: "05",
    isContactCta: true,
  },
] as const;

export interface DisciplineItem {
  readonly index: string;
  readonly label: string;
}

export const STUDIO_DISCIPLINES: readonly DisciplineItem[] = [
  { index: "01", label: "GRAPHICS DESIGNER" },
  { index: "02", label: "WEB DEVELOPER" },
  { index: "03", label: "CREATIVE TECHNOLOGIST" },
  { index: "04", label: "AI FILMMAKER" },
] as const;
