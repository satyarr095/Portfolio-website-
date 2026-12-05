import { useEffect, useRef } from "react";
import { clamp, reducedMotion } from "../lib/fx.js";
import { getLenis } from "../lib/smoothScroll.js";

const GIVEN = "Satya";
const FAMILY = "Mothukuri";

/* How hard the page has to be moving before the name lights, how much of
   that it takes to earn a strike, and how fast the charge bleeds off. */
const CHARGE_AT = 26;
const STRIKE_AT = 0.34;
const DECAY = 0.9;

/* The cooldown is the important number: two flashes a second is a
   flourish, ten is a strobe. Nothing can fire inside it, whatever asked. */
const COOLDOWN = 820;

/* Left alone, the name still fires on its own — the gap is randomised so
   it reads as weather rather than a loop. Scrolling and hovering only
   bring the next one forward. */
const IDLE_MIN = 2400;
const IDLE_MAX = 5600;
const IDLE_CHARGE = 0.5;

function Letters({ word, className }) {
  return (
    <span className={className} style={{ "--n": word.length - 1 }}>
      {[...word].map((ch, i) => (
        <span className="glyph" style={{ "--i": i }} key={`${ch}-${i}`}>
          {ch}
        </span>
      ))}
    </span>
  );
}

/**
 * The name, under its own weather.
 *
 * A strike is a bolt drawn across the lockup and a flicker that runs
 * letter by letter. Strikes arrive on a randomised idle timer, and
 * scrolling or pointing at the name pulls the next one forward: velocity
 * also charges the lockup, so the faster the page moves, the more pink
 * bleeds into the letters and the hairline between them.
 *
 * Alternate strikes run mirrored — the bolt flips, the flicker travels
 * the other way — so a quiet page never shows the same beat twice.
 *
 * All of it is written straight to the DOM from one rAF loop. None of it
 * is React state: this runs on every scroll frame.
 */
export default function Wordmark({ href = "#top" }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion()) return undefined;

    let charge = 0;
    let target = 0;
    let last = -COOLDOWN;
    let flip = false;
    let raf = 0;
    let clear = 0;
    let idle = 0;

    const frame = () => {
      charge += (target - charge) * 0.35;
      target *= DECAY;
      if (charge < 0.004) {
        charge = 0;
        target = 0;
        raf = 0;
        root.style.setProperty("--charge", "0");
        return;
      }
      root.style.setProperty("--charge", charge.toFixed(3));
      raf = requestAnimationFrame(frame);
    };

    const run = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const strike = (power = 0) => {
      if (performance.now() - last < COOLDOWN) return;
      last = performance.now();
      flip = !flip;

      root.classList.remove("is-strike", "is-alt");
      /* Force the reflow, or re-adding the class in the same frame never
         restarts the animation. */
      void root.offsetWidth;
      root.classList.add("is-strike");
      if (flip) root.classList.add("is-alt");

      clearTimeout(clear);
      clear = setTimeout(() => root.classList.remove("is-strike", "is-alt"), 900);

      if (power > 0) {
        target = Math.max(target, power);
        run();
      }
    };

    /* A hidden tab should not be running a storm. */
    const schedule = () => {
      clearTimeout(idle);
      if (document.hidden) return;
      idle = setTimeout(() => {
        strike(IDLE_CHARGE);
        schedule();
      }, IDLE_MIN + Math.random() * (IDLE_MAX - IDLE_MIN));
    };

    const push = (velocity) => {
      target = Math.max(target, clamp(Math.abs(velocity) / CHARGE_AT));
      if (target > STRIKE_AT) strike();
      run();
    };

    const onEnter = () => strike(0.45);
    const onVisible = () => schedule();

    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("focus", onEnter);
    document.addEventListener("visibilitychange", onVisible);
    schedule();

    const lenis = getLenis();
    const onLenis = () => push(lenis.velocity);
    let prev = window.scrollY;
    const onWindow = () => {
      const y = window.scrollY;
      push(y - prev);
      prev = y;
    };

    /* Lenis owns the scroll when it is up; without it, measure it. */
    if (lenis) lenis.on("scroll", onLenis);
    else window.addEventListener("scroll", onWindow, { passive: true });

    return () => {
      if (lenis) lenis.off("scroll", onLenis);
      else window.removeEventListener("scroll", onWindow);
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("focus", onEnter);
      document.removeEventListener("visibilitychange", onVisible);
      cancelAnimationFrame(raf);
      clearTimeout(clear);
      clearTimeout(idle);
    };
  }, []);

  return (
    <a
      className="wordmark"
      href={href}
      ref={rootRef}
      aria-label={`${GIVEN} ${FAMILY} — home`}
    >
      <span className="mark" aria-hidden="true">
        S
      </span>
      <span className="wordmark-text" aria-hidden="true">
        <Letters word={GIVEN} className="wordmark-given" />
        <span className="wordmark-rule" />
        <Letters word={FAMILY} className="wordmark-family" />
        <svg
          className="bolt"
          viewBox="0 0 200 40"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className="bolt-path bolt-glow"
            d="M1 25 L27 13 L43 22 L73 10 L96 20 L126 12 L150 23 L176 13 L199 20"
          />
          <path
            className="bolt-path bolt-core"
            d="M1 25 L27 13 L43 22 L73 10 L96 20 L126 12 L150 23 L176 13 L199 20"
          />
        </svg>
      </span>
    </a>
  );
}
