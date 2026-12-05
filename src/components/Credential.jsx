import { useEffect, useRef, useState } from "react";
import { siClaude } from "simple-icons";
import { awsPaths } from "../data/brandIcons.js";
import { clamp, kick, onFrame, reducedMotion } from "../lib/fx.js";
import Arrow from "./Arrow.jsx";

const MARKS = {
  aws: awsPaths,
  claude: [siClaude.path],
};

/* A validation number is hex. Scrambling it inside its own alphabet keeps
   the string the same width and the same shape while it resolves. */
const GLYPHS = "0123456789abcdef";
const FIXED = new Set(["-", " ", "·"]);

/**
 * Run a credential code from noise to its real value, left to right.
 * Writes textContent directly: this is a 60fps string, and pushing it
 * through React state would re-render the card on every frame.
 */
function decode(node, text, duration) {
  const start = performance.now();
  const n = text.length;
  let stop = () => {};
  stop = onFrame((now) => {
    const t = clamp((now - start) / duration);
    if (t >= 1) {
      node.textContent = text;
      stop();
      return false;
    }
    const edge = t * t * (3 - 2 * t) * n;
    let out = "";
    for (let i = 0; i < n; i += 1) {
      const ch = text[i];
      out += i < edge || FIXED.has(ch) ? ch : GLYPHS[(Math.random() * 16) | 0];
    }
    node.textContent = out;
    return true;
  });
  kick();
  return () => stop();
}

/**
 * One credential, rendered as a minted plate rather than a list row.
 *
 * It is an instrument: the issuer's own mark, the credential, and the
 * number that proves it. The number resolves out of noise the first time
 * the plate is seen, the foil catches the pointer the way a real printed
 * credential does, and the two things a visitor might actually want —
 * copying the number, opening the issuer's record — are both one action.
 */
export default function Credential({ cert }) {
  const rootRef = useRef(null);
  const codeRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const paths = MARKS[cert.mark] || [];

  /* Resolve the number once, when the plate is actually on screen. */
  useEffect(() => {
    const root = rootRef.current;
    const node = codeRef.current;
    if (!root || !node) return undefined;

    if (reducedMotion() || !("IntersectionObserver" in window)) {
      node.textContent = cert.code;
      root.classList.add("is-live");
      return undefined;
    }

    let cancel = () => {};
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        root.classList.add("is-live");
        cancel = decode(node, cert.code, 520 + cert.code.length * 12);
      },
      { threshold: 0.4 }
    );
    io.observe(root);
    return () => {
      io.disconnect();
      cancel();
    };
  }, [cert.code]);

  useEffect(() => {
    if (!copied) return undefined;
    const t = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(t);
  }, [copied]);

  /* The foil follows the pointer, and the plate leans a few degrees into
     it. Both are CSS variables, so the browser composites them. */
  function onPointerMove(event) {
    const el = rootRef.current;
    if (!el || reducedMotion() || event.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = clamp((event.clientX - r.left) / r.width);
    const y = clamp((event.clientY - r.top) / r.height);
    el.style.setProperty("--px", `${x * 100}%`);
    el.style.setProperty("--py", `${y * 100}%`);
    el.style.setProperty("--lean-x", `${(0.5 - y) * 6}deg`);
    el.style.setProperty("--lean-y", `${(x - 0.5) * 8}deg`);
  }

  function onPointerLeave() {
    const el = rootRef.current;
    if (!el) return;
    el.style.setProperty("--lean-x", "0deg");
    el.style.setProperty("--lean-y", "0deg");
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(cert.code);
      setCopied(true);
    } catch {
      /* Clipboard refused — leave the number selectable and say nothing
         the visitor cannot act on. */
      const node = codeRef.current;
      if (!node) return;
      const range = document.createRange();
      range.selectNodeContents(node);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }

  return (
    <article
      className="cred"
      ref={rootRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <span className="cred-sweep" aria-hidden="true" />

      <span className="cred-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          {paths.map((d) => (
            <path key={d.slice(0, 24)} d={d} fill="currentColor" />
          ))}
        </svg>
      </span>

      <h4 className="cred-name">{cert.name}</h4>
      <p className="cred-issuer">{cert.issuer}</p>

      <div className="cred-strip">
        <button
          type="button"
          className={`cred-code${copied ? " is-copied" : ""}`}
          onClick={copyCode}
        >
          <span className="cred-code-label">{cert.codeLabel}</span>
          {/* The visible number churns for a second while it resolves,
              so the one assistive tech reads is a separate, stable copy. */}
          <span className="cred-code-value" ref={codeRef} aria-hidden="true">
            {cert.code}
          </span>
          <span className="sr-only">{cert.code}</span>
          <span className="cred-code-act" aria-hidden="true">
            {copied ? "Copied" : "Copy"}
          </span>
        </button>

        <a className="cred-verify" href={cert.href} target="_blank" rel="noreferrer">
          {cert.hrefLabel}
          <Arrow />
        </a>
      </div>

      <p className="sr-only" role="status">
        {copied ? `${cert.codeLabel} copied to the clipboard` : ""}
      </p>
    </article>
  );
}
