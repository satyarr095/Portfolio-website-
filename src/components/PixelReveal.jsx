import { useEffect, useRef, useState } from "react";
import { bell, reducedMotion, trackPass } from "../lib/fx.js";
import PixelCanvas from "./PixelCanvas.jsx";

/**
 * An image in the normal flow that is a mosaic on the way in, resolves as
 * it crosses the middle of the screen, and breaks back into blocks on the
 * way out. Same engine as the hero portrait, driven by viewport position
 * instead of a sticky stage.
 *
 * `strength` is the peak block size in CSS pixels.
 */
export default function PixelReveal({
  sources,
  className = "",
  strength = 22,
  label = "",
  caption = "",
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [reduce] = useState(() => reducedMotion());

  useEffect(() => {
    if (reduce) {
      canvasRef.current?.render({ pix: 0, mix: 0 });
      return undefined;
    }
    const wrap = wrapRef.current;
    if (!wrap) return undefined;

    return trackPass(wrap, (p) => {
      // Sharp only while centred; blocks at both edges of the pass.
      canvasRef.current?.render({ pix: 1 - bell(p, 0, 1), mix: 0 });
    });
  }, [reduce]);

  return (
    <figure className={`pixel-reveal ${className}`.trim()} ref={wrapRef}>
      <div className="pixel-reveal-frame">
        <PixelCanvas ref={canvasRef} sources={sources} cellMax={strength} label={label} />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
