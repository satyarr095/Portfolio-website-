import { useEffect, useRef, useState } from "react";
import natural from "../assets/images/satya-natural.webp";
import suit from "../assets/images/satya-suit.webp";
import { bell, easeIO, reducedMotion, seg, smooth, trackPointer, trackScroll } from "../lib/fx.js";
import { onPull } from "../lib/smoothScroll.js";
import { profile } from "../data/site.js";
import PixelCanvas from "./PixelCanvas.jsx";
import ResumeButton from "./ResumeButton.jsx";

/* Suit first, then the candid shot. Focal points keep the face centred in
   a square crop — the two files are framed differently. */
const FACES = [
  { src: suit, alt: "Satya Mothukuri in a suit", focal: [0.5, 0.26] },
  { src: natural, alt: "Satya Mothukuri, candid portrait", focal: [0.58, 0.12] },
];

/**
 * The focal moment of the whole site: the portrait breaks into a block
 * mosaic, and what resolves out of the blocks is a different photograph.
 * Everything else in the hero is timed around that one event — the first
 * paragraph clears out before the dissolve, the second arrives after the
 * face has gone.
 */
export default function Hero() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const portraitRef = useRef(null);
  const copyARef = useRef(null);
  const copyBRef = useRef(null);
  const hintRef = useRef(null);
  const [reduce] = useState(() => reducedMotion());

  useEffect(() => {
    if (reduce) {
      canvasRef.current?.render({ pix: 0, mix: 0 });
      return undefined;
    }

    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return undefined;

    let scrollP = 0;
    let px = 0;
    let py = 0;
    let pull = 0;

    const paint = () => {
      const p = scrollP;
      const H = stage.offsetHeight || 1;

      /* pix is a bell: sharp, all blocks, sharp again.
         mix is held tight around the peak, so the changeover happens
         while there is nothing on screen but squares. */
      canvasRef.current?.render({
        pix: bell(p, 0.08, 0.62),
        mix: smooth(seg(p, 0.3, 0.42)),
      });

      const rise = easeIO(seg(p, 0.55, 0.92));
      const out = seg(p, 0.7, 0.88);
      const portrait = portraitRef.current;
      if (portrait) {
        const s = 1 - 0.14 * rise;
        portrait.style.transformOrigin = pull > 0.001 ? "center top" : "center center";
        portrait.style.transform = `translate3d(${-px * 24}px, ${-py * 16 - 0.2 * H * rise}px, 0) scale(${s}, ${s * (1 + pull)})`;
        portrait.style.opacity = `${1 - out}`;
        portrait.style.filter = out > 0.001 ? `blur(${out * 10}px)` : "none";
      }

      const a = seg(p, 0.04, 0.2);
      const copyA = copyARef.current;
      if (copyA) {
        copyA.style.opacity = `${1 - a}`;
        copyA.style.transform = `translate3d(${-px * 13}px, ${-48 * a - py * 9}px, 0)`;
        copyA.style.filter = a > 0.001 ? `blur(${a * 9}px)` : "none";
        copyA.style.visibility = a < 0.999 ? "" : "hidden";
      }

      const bIn = seg(p, 0.58, 0.72);
      const bOut = seg(p, 0.93, 1);
      const bAlpha = bIn * (1 - bOut);
      const copyB = copyBRef.current;
      if (copyB) {
        copyB.style.opacity = `${bAlpha}`;
        copyB.style.transform = `translate3d(${-px * 9}px, ${34 * (1 - easeIO(bIn)) - py * 7}px, 0)`;
        copyB.style.visibility = bAlpha > 0.001 ? "" : "hidden";
      }

      /* visibility, not just opacity: it parks the hint's keyframes
         instead of leaving a loop running behind the next section. */
      const hint = hintRef.current;
      if (hint) {
        const h = 1 - seg(p, 0, 0.06);
        hint.style.opacity = `${h}`;
        hint.style.visibility = h > 0.01 ? "" : "hidden";
      }
    };

    const stopScroll = trackScroll(
      section,
      (p) => {
        scrollP = p;
        paint();
      },
      { ease: 1 }
    );
    const stopPull = onPull((value) => {
      pull = value;
      paint();
    });
    const stopPointer = trackPointer((x, y) => {
      px = x;
      py = y;
      paint();
    });

    return () => {
      stopScroll();
      stopPointer();
      stopPull();
    };
  }, [reduce]);

  return (
    <section
      className={`hero${reduce ? " is-static" : ""}`}
      ref={sectionRef}
      aria-label="Introduction"
    >
      <div className="hero-stage" ref={stageRef}>
        <div className="hero-portrait" ref={portraitRef}>
          <div className="portrait-frame">
            <PixelCanvas
              ref={canvasRef}
              sources={FACES}
              cellMax={30}
              label="Portrait of Satya Mothukuri, resolving out of pixels"
            />
          </div>
        </div>

        <div className="hero-copy copy-a" ref={copyARef}>
          <h1>
            I turn slow manual work into <em>production AI that answers in seconds.</em>
          </h1>
          <p className="lede">
            AI engineer with four years shipping LLM and RAG systems for publishing and
            learning products. I have taken copy-edit cycles from several minutes to under
            thirty seconds, and built generation pipelines that stay inside a schema, a style
            guide, and a budget.
          </p>
          <div className="hero-actions">
            <a className="btn" href="#work">
              Shipped work
            </a>
            <ResumeButton ghost label="Download CV" />
          </div>
          <p className="hero-meta">
            {profile.role} · {profile.location}
          </p>
        </div>

        <div className="hero-copy copy-b" ref={copyBRef}>
          <h2>
            Take a slow manual workflow and make it something an editor can trust.
          </h2>
          <p className="copy-b-numbers">
            Copy-edit cycles from <strong>3–5 minutes</strong> to{" "}
            <strong>under 30 seconds</strong>. Course authoring down <strong>85%</strong>.
            Answers out of documents past <strong>1,000 pages</strong>. Alt text sized for{" "}
            <strong>100,000+ images</strong>.
          </p>
        </div>

        {!reduce && (
          <div className="hero-hint" ref={hintRef} aria-hidden="true">
            <span>Scroll</span>
            <i />
          </div>
        )}
      </div>
    </section>
  );
}
