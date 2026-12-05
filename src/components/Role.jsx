import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { reducedMotion } from "../lib/fx.js";

/** The responsibilities drop in one row at a time, and leave in reverse. */
export default function Role({ role, open, onToggle }) {
  const itemRef = useRef(null);
  const seen = useRef(false);

  useGSAP(
    () => {
      const body = itemRef.current?.querySelector(".role-body");
      const rows = gsap.utils.toArray(".role-point", itemRef.current);
      if (!body || !rows.length) return;

      if (reducedMotion()) {
        gsap.set(body, { height: open ? "auto" : 0, overflow: "hidden" });
        gsap.set(rows, { autoAlpha: open ? 1 : 0, y: 0 });
        return;
      }

      const first = !seen.current;
      seen.current = true;

      if (open) {
        gsap.set(body, { overflow: "hidden" });
        gsap.from(rows, {
          y: -18,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 0.45,
          ease: "power2.out",
          ...(first
            ? {
                scrollTrigger: {
                  trigger: itemRef.current,
                  start: "top 85%",
                  toggleActions: "play none none reverse",
                },
              }
            : {}),
        });
        if (!first) {
          gsap.fromTo(body, { height: 0 }, { height: "auto", duration: 0.45, ease: "power2.out" });
        }
      } else if (!first) {
        gsap.to(rows, {
          y: -12,
          autoAlpha: 0,
          stagger: 0.04,
          duration: 0.24,
          ease: "power2.in",
        });
        gsap.to(body, { height: 0, duration: 0.32, delay: 0.04, ease: "power2.in" });
      }
    },
    { scope: itemRef, dependencies: [open], revertOnUpdate: true }
  );

  return (
    <li ref={itemRef} className={open ? "open" : ""}>
      <button
        className="role-toggle"
        aria-expanded={open}
        onClick={onToggle}
      >
        <span>
          <strong>{role.company}</strong>
          <em>{role.title}</em>
        </span>
        <span className="role-meta">
          {role.dates}
          <small>
            {role.length} · {role.place}
          </small>
        </span>
      </button>
      <div className="role-body">
        <p>{role.blurb}</p>
        <ul>
          {role.points.map((point) => (
            <li className="role-point" key={point}>
              {point}
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
