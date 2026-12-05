import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CaseStudy from "./components/CaseStudy.jsx";
import Home from "./components/Home.jsx";
import ProgressRing from "./components/ProgressRing.jsx";
import { projects } from "./data/site.js";
import { getLenis } from "./lib/smoothScroll.js";

/**
 * Put the page at `y` and keep it there.
 *
 * Lenis clamps every scroll to a `limit` it measures from the document,
 * and right after React swaps a view that measurement is still stale —
 * often 0 — so a single call gets clamped back to the top. Re-measure,
 * jump, and check: if the page has not landed, the layout had not
 * settled yet, so try again on the next frame. Self-terminating.
 */
function land(lenis, y, tries = 8) {
  if (!lenis) {
    window.scrollTo(0, y);
    return;
  }
  lenis.resize();
  lenis.scrollTo(y, { immediate: true, force: true });
  if (tries > 0 && Math.abs(window.scrollY - y) > 2) {
    requestAnimationFrame(() => land(lenis, y, tries - 1));
  }
}

/**
 * A #hash in the URL on a cold load. The browser makes its own jump
 * before React has rendered the section, so it lands nowhere.
 */
function honourHash(lenis) {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id) return;

  const go = () => {
    const target = document.getElementById(id);
    if (!target) return;
    const nav =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 66;
    if (lenis) {
      /* Same call shape Lenis uses for an anchor click, so a pasted
         link and a nav click land in exactly the same place. */
      lenis.resize();
      lenis.scrollTo(target, { immediate: true, force: true, offset: -(nav + 12) });
    } else {
      window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - (nav + 12));
    }
  };

  requestAnimationFrame(() => requestAnimationFrame(go));
  window.addEventListener("load", go, { once: true });
  if (document.fonts) document.fonts.ready.then(go).catch(() => {});
}

export default function App() {
  const [activeId, setActiveId] = useState(null);
  const project = projects.find((item) => item.id === activeId);

  const mounted = useRef(false);
  /* Where the index was when the visitor left it. Coming back should
     return them to the ring they were turning, not to the top of the
     page — the orbit reads its rotation straight off scroll position,
     so restoring the scroll restores the project they had in front. */
  const indexScroll = useRef(0);

  const open = useCallback((id) => {
    indexScroll.current = window.scrollY;
    setActiveId(id);
  }, []);

  const close = useCallback(() => setActiveId(null), []);

  useEffect(() => {
    const lenis = getLenis();

    if (!mounted.current) {
      mounted.current = true;
      honourHash(lenis);
    } else if (activeId) {
      /* A case study is a new page: start at its title. */
      land(lenis, 0);
    } else {
      land(lenis, indexScroll.current);
    }

    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [activeId]);

  return (
    <div className="page">
      <a className="skip" href="#top">
        Skip to content
      </a>
      {project ? (
        <CaseStudy project={project} onBack={close} />
      ) : (
        <Home onOpen={open} />
      )}
      <ProgressRing />
    </div>
  );
}
