import { useEffect, useRef } from "react";
import { onLenisScroll } from "../lib/smoothScroll.js";

const R = 15;
const C = 2 * Math.PI * R;

/** A ring that fills with the page and glows once the visitor reaches the end. */
export default function ProgressRing() {
  const rootRef = useRef(null);
  const valueRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const value = valueRef.current;
    if (!root || !value) return undefined;

    return onLenisScroll((lenis) => {
      const p = lenis.limit > 0 ? lenis.scroll / lenis.limit : 0;
      value.style.strokeDashoffset = `${C * (1 - p)}`;
      const done = p > 0.985;
      root.classList.toggle("is-done", done);
    });
  }, []);

  return (
    /* Purely visual: the scrollbar already reports this to assistive
       tech, and a second live progress value is noise, not help. */
    <div className="progress-ring" ref={rootRef} aria-hidden="true">
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle className="ring-track" cx="18" cy="18" r={R} />
        <circle
          ref={valueRef}
          className="ring-value"
          cx="18"
          cy="18"
          r={R}
          strokeDasharray={C}
          strokeDashoffset={C}
        />
      </svg>
    </div>
  );
}
