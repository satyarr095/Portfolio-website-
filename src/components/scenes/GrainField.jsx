import { useEffect, useRef } from "react";

/* Value noise on a hashed lattice. Enough for drift, and about forty
   lines lighter than pulling in a creative-coding runtime for it. */
const hash = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

const noise = (x) => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash(i) * (1 - u) + hash(i + 1) * u;
};

const COUNT = 48;
const FPS = 12;

/** A faint warm grain. It pauses when the experience block leaves the screen. */
export default function GrainField() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const canvas = document.createElement("canvas");
    canvas.className = "grain-field";
    host.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return () => canvas.remove();

    let w = 0;
    let h = 0;
    const resize = () => {
      w = host.clientWidth || 1;
      h = host.clientHeight || 1;
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    window.addEventListener("resize", resize);

    /* The dots take the page's accent, so they follow the theme without
       anyone having to tell them it changed. */
    let tint = "rgba(194, 65, 12, 0.07)";
    const readTint = () => {
      const c = getComputedStyle(host).color;
      if (c) tint = c.replace(/rgba?\(([^)]+)\)/, (_, body) => `rgba(${body.split(",").slice(0, 3).join(",")}, 0.07)`);
    };
    readTint();
    const themeWatch = new MutationObserver(readTint);
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    let raf = 0;
    let last = 0;
    let frame = 0;
    let running = false;

    const draw = (now) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 1000 / FPS) return;
      last = now;
      frame += 1;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = tint;
      const t = frame * 0.1;
      for (let i = 0; i < COUNT; i += 1) {
        const x = noise(i * 4.7 + t) * w;
        const y = noise(i * 4.7 + 91.3 + t) * h;
        ctx.beginPath();
        ctx.arc(x, y, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(draw);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? start() : stop()),
      { rootMargin: "40px" }
    );
    io.observe(host);

    return () => {
      io.disconnect();
      themeWatch.disconnect();
      stop();
      window.removeEventListener("resize", resize);
      canvas.remove();
    };
  }, []);

  return <div className="grain-host" ref={hostRef} aria-hidden="true" />;
}
