"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { NAV_ITEMS, type NavItem } from "@/lib/navigation";

interface MobileNavDrawerProps {
  isOpen: boolean;
  activeSection: string;
  onClose: () => void;
  onNavigate: (item: NavItem) => void;
}

export function MobileNavDrawer({
  isOpen,
  activeSection,
  onClose,
  onNavigate,
}: MobileNavDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const primaryLinks = NAV_ITEMS.filter((item) => !item.isContactCta);
  const contactItem = NAV_ITEMS.find((item) => item.isContactCta);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 md:hidden"
        >
          {/* Dimmed backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/80 backdrop-blur-md"
          />

          {/* Floating sheet panel */}
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-4 mt-4 flex flex-col overflow-hidden rounded-2xl border border-[color:var(--border-medium)] bg-surface/95 p-5 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-[color:var(--border-subtle)] pb-4">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-primary"
                />
                <span className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
                  NAVIGATION
                </span>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[color:var(--border-medium)] bg-background/70 text-foreground transition-colors hover:border-[color:var(--border-primary)] hover:text-primary"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <nav aria-label="Mobile menu" className="py-4">
              <ul className="flex flex-col divide-y divide-[color:var(--border-subtle)]">
                {primaryLinks.map((item, idx) => {
                  const isActive = activeSection === item.id;
                  return (
                    <motion.li
                      key={item.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.04 * idx,
                        duration: 0.25,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <a
                        href={item.href}
                        onClick={(event) => {
                          event.preventDefault();
                          onNavigate(item);
                        }}
                        aria-current={isActive ? "location" : undefined}
                        className={`flex min-h-[54px] items-center justify-between py-3 transition-colors ${
                          isActive
                            ? "text-primary"
                            : "text-foreground active:text-primary"
                        }`}
                      >
                        <span className="flex items-baseline gap-4">
                          <span className="font-mono text-[11px] tracking-[0.16em] text-muted">
                            {item.index}
                          </span>
                          <span className="font-display text-xl font-semibold tracking-[-0.02em]">
                            {item.label}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full transition-opacity ${
                            isActive
                              ? "bg-primary opacity-100"
                              : "bg-muted opacity-25"
                          }`}
                        />
                      </a>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            {contactItem && (
              <div className="border-t border-[color:var(--border-subtle)] pt-4">
                <a
                  href={contactItem.href}
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate(contactItem);
                  }}
                  className="flex min-h-[50px] w-full items-center justify-between rounded-xl bg-primary px-5 py-3.5 font-mono text-xs font-medium tracking-[0.16em] text-background uppercase transition-colors active:bg-[#e3ad10]"
                >
                  <span>{contactItem.label}</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                </a>
              </div>
            )}

            <div className="mt-4 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              <span>GBEST STUDIO</span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-secondary"
                />
                PORTFOLIO
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
