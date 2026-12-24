"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { StudioButton } from "@/components/ui/StudioButton";
import { ensureGsapRegistered, gsap } from "@/lib/gsap";
import { STUDIO_CONTACT_CONFIG } from "@/lib/portfolio-data";

export function ContactSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);
  const [socialNotice, setSocialNotice] = useState<string | null>(null);
  const [briefState, setBriefState] = useState({
    name: "",
    discipline: "Web Development",
    message: "",
  });
  const [briefSubmitted, setBriefSubmitted] = useState(false);

  useEffect(() => {
    const container = sectionRef.current;
    if (!container) return;

    ensureGsapRegistered();

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-contact-reveal]", {
          y: 22,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: container,
            start: "top 92%",
            fastScrollEnd: true,
            once: true,
          },
        });
      }, container);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const handleCopyEmailPlaceholder = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_CONTACT_CONFIG.emailPlaceholder);
      setCopiedNotice("Placeholder copied — replace with your real email before launch.");
      window.setTimeout(() => setCopiedNotice(null), 3400);
    } catch {
      setCopiedNotice("Update your real email inside src/lib/portfolio-data.ts.");
      window.setTimeout(() => setCopiedNotice(null), 3400);
    }
  };

  const handleSocialClick = (label: string, href: string | null) => {
    if (href && /^https?:\/\//i.test(href)) {
      window.open(href, "_blank", "noopener,noreferrer");
      return;
    }
    setSocialNotice(
      `${label} link is a placeholder. Add your real ${label} URL in src/lib/portfolio-data.ts.`
    );
    window.setTimeout(() => setSocialNotice(null), 3800);
  };

  const handleBriefSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (STUDIO_CONTACT_CONFIG.emailConfigured) {
      const subject = encodeURIComponent(
        `GBEST STUDIO Inquiry — ${briefState.discipline}`
      );
      const body = encodeURIComponent(
        `Name: ${briefState.name}\nFocus: ${briefState.discipline}\n\n${briefState.message}`
      );
      window.location.href = `mailto:${STUDIO_CONTACT_CONFIG.emailPlaceholder}?subject=${subject}&body=${body}`;
    }
    setBriefSubmitted(true);
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-labelledby="contact-heading"
      className="relative scroll-mt-24 overflow-x-clip border-t border-[color:var(--border-subtle)] px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px]">
        <SectionHeader
          index="06"
          eyebrow="COLLABORATION"
          headingId="contact-heading"
          title="START A PROJECT."
          accent="accent"
        />

        {/* Visually Memorable Obsidian Studio Closing Card */}
        <div
          data-contact-reveal
          className="relative overflow-hidden rounded-[26px] border border-[color:var(--border-medium)] bg-surface/90 p-1.5 shadow-[var(--shadow-stage)]"
        >
          <div className="relative overflow-hidden rounded-[20px] border border-[color:var(--border-subtle)] bg-[color:var(--viewport-obsidian)] px-6 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
            {/* Matching Studio Lighting Atmosphere (Deep Teal + Warm Yellow + Subtle Coral) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(60% 55% at 82% 14%, rgba(7, 91, 85, 0.3) 0%, rgba(13, 16, 15, 0) 70%), radial-gradient(46% 42% at 12% 88%, rgba(245, 189, 24, 0.14) 0%, rgba(13, 16, 15, 0) 68%), radial-gradient(35% 35% at 92% 88%, rgba(185, 77, 70, 0.12) 0%, rgba(13, 16, 15, 0) 70%)",
              }}
            />
            <div
              aria-hidden="true"
              className="stage-grid pointer-events-none absolute inset-0 opacity-45"
            />

            <div className="relative z-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
              {/* Left: Bold Closing Statement & Primary Contact Button */}
              <div className="space-y-6 lg:col-span-7">
                <div className="inline-flex items-center gap-2.5 rounded-full border border-[color:var(--border-subtle)] bg-surface/80 px-3.5 py-1.5 backdrop-blur-sm">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-primary shadow-[0_0_10px_rgba(245,189,24,0.7)]"
                  />
                  <span className="font-mono text-[10px] tracking-[0.2em] text-foreground/85 uppercase">
                    OPEN FOR CREATIVE COLLABORATIONS
                  </span>
                </div>

                <h3 className="font-display text-3xl leading-[1.06] font-bold tracking-[-0.038em] text-pretty text-foreground sm:text-4xl lg:text-[3.1rem]">
                  {STUDIO_CONTACT_CONFIG.heading}
                </h3>

                <p className="max-w-[50ch] text-base leading-[1.7] text-foreground/80">
                  {STUDIO_CONTACT_CONFIG.collaborationMessage}
                </p>

                <div className="flex flex-col gap-3.5 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
                  <StudioButton
                    href="#contact-composer"
                    variant="primary"
                    onClick={(e) => {
                      e.preventDefault();
                      setComposerOpen((open) => !open);
                      setBriefSubmitted(false);
                    }}
                  >
                    {composerOpen ? "CLOSE PROJECT BRIEF" : "INITIATE CONTACT"}
                  </StudioButton>

                  {STUDIO_CONTACT_CONFIG.emailConfigured ? (
                    <a
                      href={`mailto:${STUDIO_CONTACT_CONFIG.emailPlaceholder}`}
                      className="inline-flex min-h-[52px] max-w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[color:var(--border-medium)] bg-surface/80 px-4 py-3 font-mono text-[10.5px] tracking-[0.12em] text-foreground/90 transition-colors hover:border-[color:var(--border-primary)] hover:text-primary sm:px-6 sm:text-[11px] sm:tracking-[0.14em]"
                    >
                      <Mail
                        className="h-4 w-4 shrink-0 text-primary"
                        strokeWidth={1.75}
                      />
                      <span className="break-all sm:break-normal">
                        {STUDIO_CONTACT_CONFIG.emailPlaceholder}
                      </span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCopyEmailPlaceholder}
                      aria-label="Copy email placeholder address"
                      className="inline-flex min-h-[52px] max-w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[color:var(--border-medium)] bg-surface/80 px-4 py-3 font-mono text-[10.5px] tracking-[0.12em] text-foreground/90 transition-colors hover:border-[color:var(--border-primary)] hover:text-primary sm:px-6 sm:text-[11px] sm:tracking-[0.14em]"
                    >
                      <Mail
                        className="h-4 w-4 shrink-0 text-primary"
                        strokeWidth={1.75}
                      />
                      <span className="break-all sm:break-normal">
                        {STUDIO_CONTACT_CONFIG.emailPlaceholder}
                      </span>
                      {copiedNotice ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 shrink-0 text-muted" />
                      )}
                    </button>
                  )}
                </div>

                {copiedNotice ? (
                  <p
                    role="status"
                    className="font-mono text-[11px] tracking-[0.1em] text-primary"
                  >
                    {copiedNotice}
                  </p>
                ) : null}
              </div>

              {/* Right: Direct Email Placeholder & Social Placeholders Panel */}
              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-2xl border border-[color:var(--border-subtle)] bg-surface/75 p-5 backdrop-blur-md">
                  <div className="flex items-center justify-between gap-2 border-b border-[color:var(--border-subtle)] pb-3">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                      DIRECT EMAIL · PLACEHOLDER
                    </span>
                    <span className="rounded-full border border-primary/35 bg-primary/10 px-2 py-0.5 font-mono text-[9px] tracking-[0.16em] text-primary uppercase">
                      CONFIGURE
                    </span>
                  </div>
                  <p className="mt-3 font-mono text-sm text-foreground">
                    {STUDIO_CONTACT_CONFIG.emailPlaceholder}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {STUDIO_CONTACT_CONFIG.locationPlaceholder}
                  </p>
                </div>

                <div className="rounded-2xl border border-[color:var(--border-subtle)] bg-surface/75 p-5 backdrop-blur-md">
                  <p className="mb-3 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                    SOCIAL CHANNELS · PLACEHOLDERS
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
                    {STUDIO_CONTACT_CONFIG.socials.map((social) => (
                      <motion.button
                        key={social.id}
                        type="button"
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.2 }}
                        onClick={() =>
                          handleSocialClick(social.label, social.href)
                        }
                        className="group flex cursor-pointer items-center justify-between rounded-xl border border-[color:var(--border-subtle)] bg-background/65 px-3.5 py-2.5 text-left transition-colors hover:border-[color:var(--border-primary)]"
                      >
                        <span>
                          <span className="block font-mono text-[10.5px] font-medium tracking-[0.14em] text-foreground/90 uppercase group-hover:text-primary">
                            {social.label}
                          </span>
                          <span className="block font-mono text-[9px] tracking-[0.1em] text-muted">
                            {social.href ? "Connected" : "Placeholder"}
                          </span>
                        </span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                          strokeWidth={1.8}
                        />
                      </motion.button>
                    ))}
                  </div>
                  {socialNotice ? (
                    <p
                      role="status"
                      className="mt-3 font-mono text-[10.5px] leading-relaxed text-primary"
                    >
                      {socialNotice}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Optional Client-Side Collaboration Brief Composer (Zero Paid Backend Required) */}
            {composerOpen ? (
              <div
                id="contact-composer"
                className="relative z-10 mt-8 border-t border-[color:var(--border-subtle)] pt-8"
              >
                {briefSubmitted ? (
                  <div className="rounded-2xl border border-primary/40 bg-primary/10 p-6">
                    <p className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
                      BRIEF PREPARED (PREVIEW MODE)
                    </p>
                    <p className="mt-2 text-sm text-foreground/90">
                      Thank you{briefState.name ? `, ${briefState.name}` : ""}.
                      Once your real studio email address is configured in{" "}
                      <code className="font-mono text-xs text-primary">
                        src/lib/portfolio-data.ts
                      </code>
                      , this brief can launch directly to your inbox or connect
                      to your preferred free form endpoint.
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={handleBriefSubmit}
                    className="grid grid-cols-1 gap-4 md:grid-cols-12"
                  >
                    <div className="md:col-span-5">
                      <label
                        htmlFor="contact-name"
                        className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-muted uppercase"
                      >
                        YOUR NAME
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={briefState.name}
                        onChange={(e) =>
                          setBriefState((s) => ({ ...s, name: e.target.value }))
                        }
                        placeholder="Alex Morgan"
                        className="w-full rounded-xl border border-[color:var(--border-medium)] bg-background/80 px-4 py-3 text-sm text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-7">
                      <label
                        htmlFor="contact-discipline"
                        className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-muted uppercase"
                      >
                        PROJECT FOCUS
                      </label>
                      <select
                        id="contact-discipline"
                        value={briefState.discipline}
                        onChange={(e) =>
                          setBriefState((s) => ({
                            ...s,
                            discipline: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-[color:var(--border-medium)] bg-background/80 px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none"
                      >
                        <option value="Graphics Design & Branding">
                          Graphics Design &amp; Branding
                        </option>
                        <option value="Web Development">Web Development</option>
                        <option value="Creative Technology">
                          Creative Technology
                        </option>
                        <option value="AI Filmmaking">AI Filmmaking</option>
                      </select>
                    </div>

                    <div className="md:col-span-12">
                      <label
                        htmlFor="contact-message"
                        className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-muted uppercase"
                      >
                        PROJECT OUTLINE
                      </label>
                      <textarea
                        id="contact-message"
                        rows={3}
                        required
                        value={briefState.message}
                        onChange={(e) =>
                          setBriefState((s) => ({
                            ...s,
                            message: e.target.value,
                          }))
                        }
                        placeholder="Share a short summary of your goals, scope and timeline..."
                        className="w-full rounded-xl border border-[color:var(--border-medium)] bg-background/80 px-4 py-3 text-sm text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-12">
                      <p className="font-mono text-[10px] tracking-[0.14em] text-muted">
                        CLIENT-SIDE PREVIEW · NO PAID FORM SERVICE REQUIRED
                      </p>
                      <button
                        type="submit"
                        className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full bg-primary px-6 py-2.5 font-mono text-[11px] font-medium tracking-[0.16em] text-background uppercase transition-colors hover:bg-[#f7c83b]"
                      >
                        <span>PREPARE BRIEF</span>
                        <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
