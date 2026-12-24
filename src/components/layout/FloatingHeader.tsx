"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Menu } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { MobileNavDrawer } from "@/components/layout/MobileNavDrawer";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { NAV_ITEMS, type NavItem } from "@/lib/navigation";

interface FloatingHeaderProps {
  hasLogoAsset: boolean;
}

export function FloatingHeader({ hasLogoAsset }: FloatingHeaderProps) {
  const { scrollTo } = useSmoothScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("home");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const observedIds = [...NAV_ITEMS.map((item) => item.id), "tools"];
    const elements = observedIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const topId = visible[0]?.target.id;
        if (topId) {
          setActiveSection(topId === "tools" ? "work" : topId);
        }
      },
      {
        rootMargin: "-22% 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (item: NavItem) => {
    setIsMobileMenuOpen(false);
    setActiveSection(item.id);
    scrollTo(item.href, item.id === "home" ? 0 : -96);
  };

  const standardLinks = NAV_ITEMS.filter((item) => !item.isContactCta);
  const contactItem = NAV_ITEMS.find((item) => item.isContactCta);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 pt-3.5 sm:px-6 sm:pt-4 lg:px-8">
        <div
          className={`pointer-events-auto mx-auto flex max-w-[1280px] items-center justify-between rounded-2xl border px-4 transition-all duration-300 ease-[var(--ease-studio)] sm:px-5 lg:px-6 ${
            isScrolled
              ? "h-[60px] border-[color:var(--border-medium)] bg-[color:var(--header-bg-scrolled)] shadow-[var(--shadow-header)] backdrop-blur-xl sm:h-[62px]"
              : "h-[64px] border-[color:var(--border-subtle)] bg-[color:var(--header-bg)] shadow-[var(--shadow-header-rest)] backdrop-blur-md sm:h-[66px]"
          }`}
        >
          {/* Left: Authoritative GBEST Logo */}
          <a
            href="#home"
            onClick={(event) => {
              event.preventDefault();
              handleNavClick(NAV_ITEMS[0]);
            }}
            aria-label="GBEST STUDIO — Back to top"
            className="group inline-flex cursor-pointer items-center gap-3 rounded-lg py-1 transition-opacity duration-200 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <BrandLogo hasLogoAsset={hasLogoAsset} />
          </a>

          {/* Right: Desktop Navigation Links + Distinctive Contact CTA */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex lg:gap-1.5"
          >
            <ul className="flex items-center gap-1 lg:gap-1.5">
              {standardLinks.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      onClick={(event) => {
                        event.preventDefault();
                        handleNavClick(item);
                      }}
                      aria-current={isActive ? "location" : undefined}
                      className={`relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 font-mono text-[11px] tracking-[0.16em] uppercase transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:px-4 ${
                        isActive
                          ? "text-foreground"
                          : "text-muted hover:bg-foreground/[0.04] hover:text-foreground"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="header-active-pill"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 34,
                          }}
                          className="absolute inset-0 -z-10 rounded-full border border-[color:var(--border-medium)] bg-surface-secondary/85 shadow-[0_1px_0_rgba(243,240,232,0.08)_inset]"
                        />
                      )}
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="relative z-10 h-1.5 w-1.5 rounded-full bg-primary"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>

            {contactItem && (
              <div className="ml-2 border-l border-[color:var(--border-subtle)] pl-3 lg:ml-3 lg:pl-4">
                <motion.a
                  href={contactItem.href}
                  onClick={(event) => {
                    event.preventDefault();
                    handleNavClick(contactItem);
                  }}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className={`group inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-4 font-mono text-[11px] font-medium tracking-[0.16em] uppercase transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:px-[18px] ${
                    activeSection === contactItem.id
                      ? "border-primary bg-primary text-background shadow-[0_10px_24px_-10px_rgba(245,189,24,0.45)]"
                      : "border-[color:var(--border-primary)] bg-primary/[0.08] text-primary hover:border-primary hover:bg-primary hover:text-background hover:shadow-[0_10px_24px_-10px_rgba(245,189,24,0.42)]"
                  }`}
                >
                  <span>{contactItem.label}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={2}
                  />
                </motion.a>
              </div>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label="Open navigation menu"
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[color:var(--border-medium)] bg-surface/85 px-3.5 text-foreground transition-colors duration-200 hover:border-[color:var(--border-primary)] hover:text-primary md:hidden"
          >
            <span className="font-mono text-[10px] tracking-[0.18em] uppercase">
              MENU
            </span>
            <Menu className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </header>

      <MobileNavDrawer
        isOpen={isMobileMenuOpen}
        activeSection={activeSection}
        onClose={() => setIsMobileMenuOpen(false)}
        onNavigate={handleNavClick}
      />
    </>
  );
}
