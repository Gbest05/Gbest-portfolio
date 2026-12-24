"use client";

import { useState } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { SELECTED_CHARACTER_METADATA } from "@/lib/character-spec";
import { NAV_ITEMS } from "@/lib/navigation";
import { STUDIO_CONTACT_CONFIG } from "@/lib/portfolio-data";

interface StudioFooterProps {
  hasLogoAsset?: boolean;
}

export function StudioFooter({ hasLogoAsset = false }: StudioFooterProps) {
  const { scrollTo } = useSmoothScroll();
  const [notice, setNotice] = useState<string | null>(null);
  const year = new Date().getFullYear();

  const handleBackToTop = () => {
    scrollTo("#home", 0);
  };

  const handleSocialClick = (label: string, href: string | null) => {
    if (href && /^https?:\/\//i.test(href)) {
      window.open(href, "_blank", "noopener,noreferrer");
      return;
    }
    setNotice(`${label} URL placeholder — configure in src/lib/portfolio-data.ts.`);
    window.setTimeout(() => setNotice(null), 3200);
  };

  return (
    <footer className="relative border-t border-[color:var(--border-subtle)] bg-surface/40 px-4 pt-14 pb-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1280px]">
        {/* Top Footer Band: Identity, Navigation, Socials, Back to Top */}
        <div className="grid grid-cols-1 gap-10 border-b border-[color:var(--border-subtle)] pb-10 md:grid-cols-12">
          {/* Identity */}
          <div className="space-y-3 md:col-span-5">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleBackToTop();
              }}
              aria-label="GBEST STUDIO — Back to top"
              className="inline-flex cursor-pointer items-center"
            >
              <BrandLogo hasLogoAsset={hasLogoAsset} />
            </a>
            <p className="max-w-[36ch] text-sm leading-relaxed text-muted">
              Multidisciplinary creative practice across graphics design, web
              development, creative technology and AI filmmaking.
            </p>
            <div className="flex items-center gap-2 pt-1 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-primary"
              />
              <span>DESIGN · CODE · CINEMA</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3">
            <p className="mb-3.5 font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
              NAVIGATION
            </p>
            <ul className="space-y-2.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(item.href, item.id === "home" ? 0 : -96);
                    }}
                    className="inline-flex cursor-pointer items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-foreground/80 uppercase transition-colors hover:text-primary"
                  >
                    <span className="text-[9.5px] text-muted">{item.index}</span>
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Links (Placeholders) */}
          <div className="md:col-span-2">
            <p className="mb-3.5 font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
              SOCIALS
            </p>
            <ul className="space-y-2.5">
              {STUDIO_CONTACT_CONFIG.socials.map((social) => (
                <li key={social.id}>
                  <button
                    type="button"
                    onClick={() => handleSocialClick(social.label, social.href)}
                    className="group inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] text-foreground/80 uppercase transition-colors hover:text-primary"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight
                      className="h-3 w-3 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                      strokeWidth={1.8}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Back to Top Control */}
          <div className="flex flex-col items-start justify-between gap-4 md:col-span-2 md:items-end">
            <button
              type="button"
              onClick={handleBackToTop}
              aria-label="Back to top"
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[color:var(--border-medium)] bg-background/80 px-4 py-2.5 font-mono text-[10.5px] tracking-[0.18em] text-foreground/85 uppercase transition-all duration-250 hover:border-[color:var(--border-primary)] hover:text-primary"
            >
              <span>TOP</span>
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-surface-secondary text-primary transition-transform duration-250 group-hover:-translate-y-0.5">
                <ArrowUp className="h-3.5 w-3.5" strokeWidth={2} />
              </span>
            </button>

            <span className="font-mono text-[9.5px] tracking-[0.16em] text-muted uppercase md:text-right">
              PORTFOLIO EDITION
            </span>
          </div>
        </div>

        {notice ? (
          <p
            role="status"
            className="mt-4 font-mono text-[10.5px] tracking-[0.1em] text-primary"
          >
            {notice}
          </p>
        ) : null}

        {/* Bottom Copyright & 3D Attribution Line */}
        <div className="mt-6 flex flex-col items-start justify-between gap-3 text-muted sm:flex-row sm:items-center">
          <p className="font-mono text-[10.5px] tracking-[0.18em] uppercase">
            © {year} GBEST STUDIO — ALL RIGHTS RESERVED
          </p>
          <p className="font-mono text-[9.5px] leading-relaxed tracking-[0.08em] text-muted sm:text-right">
            {SELECTED_CHARACTER_METADATA.websiteAttribution}
          </p>
        </div>
      </div>
    </footer>
  );
}
