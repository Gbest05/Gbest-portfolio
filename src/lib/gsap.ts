"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let isRegistered = false;

/**
 * Registers GSAP plugins once on the client.
 * Prepared for Phase 2+ ScrollTrigger choreography.
 */
export function ensureGsapRegistered(): void {
  if (typeof window === "undefined" || isRegistered) {
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  isRegistered = true;
}

export { gsap, ScrollTrigger };
