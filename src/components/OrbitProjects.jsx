import { useEffect, useRef, useState } from "react";
import { TAU, clamp, easeOut, reducedMotion, smooth, trackScroll, whenNear } from "../lib/fx.js";
import { projects } from "../data/site.js";
import Arrow from "./Arrow.jsx";

const N = projects.length;
const STEP = TAU / N;

/** True while the viewport is too narrow, or motion is unwelcome. */
function useFlatLayout() {
  const [flat, setFlat] = useState(() => {
    if (typeof window === "undefined") return true;
    return (
      reducedMotion() || window.matchMedia("(max-width: 820px), (pointer: coarse)").matches
    );
  });

  useEffect(() => {
    const query = window.matchMedia(
      "(max-width: 820px), (pointer: coarse), (prefers-reduced-motion: reduce)"
    );
    const sync = () => setFlat(query.matches);
    query.addEventListener("change", sync);
    sync();
    return () => query.removeEventListener("change", sync);
  }, []);

  return flat;
}

export default function OrbitProjects({ onOpen }) {
  const flat = useFlatLayout();
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const ringRef = useRef(null);
  const cardRefs = useRef([]);
  const progressRef = useRef(0);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  /* Scroll so that card `i` comes to the front of the ring. */
  function rotateTo(i) {
    const section = sectionRef.current;
    if (!section) return;
    const rect = section.getBoundingClientRect();
    const span = rect.height - window.innerHeight;
    if (span <= 0) return;
    const top = rect.top + window.scrollY;
    const target = N > 1 ? i / (N - 1) : 0;
    window.scrollTo({ top: top + span * target, behavior: "smooth" });
  }

  function handleCard(i) {
    if (flat || i === activeRef.current) onOpen(projects[i].id);
    else rotateTo(i);
  }

  useEffect(() => {
    if (flat) return undefined;
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return undefined;

    /* `pop` runs 0 -> 1 once the ring is near: the cards spiral out of
       the centre instead of simply appearing. Radius, scale and an extra
       twist are all multiplied by it, so they travel along their own
       radial vector while the whole ring unwinds. */
    let pop = 0;
    let popStart = 0;
    let popping = false;

    const place = () => {
      const p = progressRef.current;
      const rx = Math.min(stage.offsetWidth * 0.35, 352);
      const ry = Math.min(stage.offsetHeight * 0.2, 112);
      const rot = p * STEP * (N - 1);
      const spin = (1 - pop) * -0.85;

      for (let i = 0; i < N; i++) {
        const card = cardRefs.current[i];
        if (!card) continue;

        const theta = i * STEP - rot + spin;
        const depth = Math.cos(theta);
        const front = (depth + 1) / 2;

        const x = Math.sin(theta) * rx * pop;
        const y = depth * ry * pop;
        const scale = (0.58 + 0.42 * front) * (0.34 + 0.66 * pop);
        const opacity = (0.16 + 0.84 * Math.pow(front, 1.5)) * pop;
        const blur = (1 - front) * 4.5;

        card.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${scale})`;
        card.style.opacity = `${opacity}`;
        card.style.filter = blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : "none";
        card.style.zIndex = `${Math.round(front * 100)}`;
        card.style.pointerEvents = opacity < 0.2 ? "none" : "";
        card.classList.toggle("is-front", front > 0.86);
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `scale(${0.72 + 0.28 * pop})`;
        ringRef.current.style.opacity = `${pop * 0.9}`;
      }

      const index = clamp(Math.round(rot / STEP), 0, N - 1);
      if (index !== activeRef.current) {
        activeRef.current = index;
        setActive(index);
      }
    };

    const stopNear = whenNear(section, () => {
      popping = true;
      popStart = performance.now();
      const step = () => {
        if (!popping) return;
        pop = easeOut((performance.now() - popStart) / 1000);
        place();
        if (pop < 1) requestAnimationFrame(step);
        else {
          pop = 1;
          popping = false;
          place();
        }
      };
      requestAnimationFrame(step);
    });

    const stopScroll = trackScroll(
      section,
      (p) => {
        progressRef.current = p;
        if (!popping) place();
      },
      { ease: 0.12 }
    );

    return () => {
      popping = false;
      stopNear();
      stopScroll();
    };
  }, [flat]);

  if (flat) {
    return (
      <section id="work" className="section">
        <div className="section-head">
          <h2>Shipped work</h2>
          <p>Four products at HurixDigital. Each one replaced a queue of manual steps.</p>
        </div>
        <ol className="projects">
          {projects.map((project) => (
            <li key={project.id}>
              <article className="project-row">
                <span className="idx">{project.index}</span>
                <div className="project-copy">
                  <h3>{project.name}</h3>
                  <p>{project.line}</p>
                </div>
                <button className="more" onClick={() => onOpen(project.id)}>
                  More information
                </button>
              </article>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section
      id="work"
      className="section orbit"
      ref={sectionRef}
      style={{ "--orbit-scroll": `${(N - 1) * 80}vh` }}
      aria-label="Shipped work"
    >
      <div className="orbit-sticky">
        <div className="section-head orbit-head">
          <h2>Shipped work</h2>
          <p>
            Four products at HurixDigital. Each one replaced a queue of manual steps. Keep
            scrolling to bring one forward.
          </p>
        </div>

        <div className="orbit-stage" ref={stageRef}>
          <span className="orbit-ring" ref={ringRef} aria-hidden="true" />
          {projects.map((project, i) => (
            <button
              type="button"
              key={project.id}
              className="orbit-card"
              ref={(node) => {
                cardRefs.current[i] = node;
              }}
              onClick={() => handleCard(i)}
              aria-label={
                i === active
                  ? `Open case study: ${project.name}`
                  : `Bring ${project.name} to the front`
              }
            >
              <span className="idx">{project.index}</span>
              <h3>{project.name}</h3>
              <p>{project.line}</p>
              <span className="orbit-outcome">{project.outcome}</span>
              <span className="orbit-cta">
                More information <Arrow />
              </span>
            </button>
          ))}
        </div>

        <div className="orbit-rail" role="tablist" aria-label="Projects">
          {projects.map((project, i) => (
            <button
              type="button"
              key={project.id}
              role="tab"
              aria-selected={i === active}
              className={i === active ? "on" : ""}
              onClick={() => rotateTo(i)}
            >
              <span>{project.index}</span>
              <em>{project.name}</em>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
