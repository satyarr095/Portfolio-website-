import { useEffect, useRef } from "react";

export default function LiquidField() {
  const turbRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let t = 0;
    let cx = 0.72;
    let cy = 0.32;
    let tx = cx;
    let ty = cy;

    const onMove = (event) => {
      tx = event.clientX / window.innerWidth;
      ty = event.clientY / window.innerHeight;
      if (reduce) {
        root.style.setProperty("--mx", tx.toFixed(4));
        root.style.setProperty("--my", ty.toFixed(4));
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });

    if (reduce) {
      return () => window.removeEventListener("pointermove", onMove);
    }

    const tick = () => {
      t += 0.007;
      cx += (tx - cx) * 0.045;
      cy += (ty - cy) * 0.045;
      root.style.setProperty("--mx", cx.toFixed(4));
      root.style.setProperty("--my", cy.toFixed(4));
      const x = 0.0075 + Math.sin(t) * 0.0032;
      const y = 0.012 + Math.cos(t * 0.71) * 0.0036;
      turbRef.current?.setAttribute("baseFrequency", `${x.toFixed(4)} ${y.toFixed(4)}`);
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="liquid" aria-hidden="true">
      <svg className="liquid-defs" xmlns="http://www.w3.org/2000/svg">
        <filter id="liquid" x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
          <feTurbulence
            ref={turbRef}
            type="fractalNoise"
            baseFrequency="0.008 0.013"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="78" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="liquid-blobs" />
    </div>
  );
}
