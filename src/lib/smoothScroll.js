import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { reducedMotion } from "./fx.js";

gsap.registerPlugin(ScrollTrigger, useGSAP);

let lenis = null;
let pull = 0;
let holding = false;
const pullers = new Set();

function emitPull() {
  pullers.forEach((fn) => fn(pull));
}

function setPull(next, hold) {
  holding = hold;
  pull = Math.max(0, Math.min(0.16, next));
  emitPull();
}

/** Subscribe to the overscroll stretch at the top of the page, 0..0.16. */
export function onPull(fn) {
  pullers.add(fn);
  fn(pull);
  return () => pullers.delete(fn);
}

export function getLenis() {
  return lenis;
}

export function onLenisScroll(fn) {
  if (!lenis) return () => {};
  fn(lenis);
  return lenis.on("scroll", fn);
}

/**
 * Lenis owns the scroll. GSAP's ticker is the only rAF, and every scroll
 * notifies ScrollTrigger. Calling this twice (Strict Mode, HMR) is a no-op.
 */
export function initSmoothScroll() {
  if (lenis) return lenis;

  const reduce = reducedMotion();

  /* Anchor jumps have to clear the sticky nav. The nav publishes its own
     height, so the offset follows it instead of guessing. */
  const navH =
    parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 66;

  lenis = new Lenis({
    autoRaf: false,
    lerp: 0.085,
    anchors: { offset: -(navH + 12) },
    stopInertiaOnNavigate: true,
    respectReducedMotion: true,
    virtualScroll(data) {
      if (reduce || !lenis) return true;
      if (lenis.animatedScroll <= 1 && data.deltaY < 0) {
        setPull(pull + Math.min(0.05, -data.deltaY * 0.00045), false);
      }
      return true;
    },
  });

  lenis.on("scroll", ScrollTrigger.update);

  /* Automated visual checks need a handle on the scroller: Lenis owns the
     wheel, so window.scrollTo would fight it. Dev only. */
  if (import.meta.env.DEV) window.__lenis = lenis;

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
    if (!holding && pull > 0) {
      pull *= 0.84;
      if (pull < 0.002) pull = 0;
      emitPull();
    }
  });
  gsap.ticker.lagSmoothing(0);

  if (!reduce) {
    let origin = 0;
    let armed = false;

    window.addEventListener(
      "touchstart",
      (event) => {
        if (lenis.animatedScroll > 2) return;
        origin = event.touches[0].clientY;
        armed = true;
      },
      { passive: true }
    );
    window.addEventListener(
      "touchmove",
      (event) => {
        if (!armed || lenis.animatedScroll > 2) return;
        const dy = event.touches[0].clientY - origin;
        if (dy > 6) setPull(dy / 900, true);
      },
      { passive: true }
    );
    const release = () => {
      armed = false;
      holding = false;
    };
    window.addEventListener("touchend", release, { passive: true });
    window.addEventListener("touchcancel", release, { passive: true });
  }

  if (document.fonts) {
    document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
  }

  return lenis;
}
