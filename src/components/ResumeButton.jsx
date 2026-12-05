import { useState } from "react";
import { motion } from "motion/react";
import { profile } from "../data/site.js";
import { reducedMotion } from "../lib/fx.js";

function colors() {
  const styles = getComputedStyle(document.documentElement);
  return [
    styles.getPropertyValue("--accent").trim() || "#c2410c",
    styles.getPropertyValue("--wash").trim() || "#f6d7b8",
    styles.getPropertyValue("--ink").trim() || "#1b1612",
    "#fff8f3",
  ];
}

/** Squashes on press, throws confetti from its centre, then draws a check. */
export default function ResumeButton({ ghost = false, label = "Resume PDF" }) {
  const [plays, setPlays] = useState(0);
  const reduce = reducedMotion();

  return (
    <motion.a
      className={`btn resume-btn${ghost ? " ghost" : ""}`}
      href={profile.resume}
      download="Satya_Mothukuri_AI_Engineer_Resume.pdf"
      whileTap={reduce ? undefined : { scaleX: 1.06, scaleY: 0.88 }}
      transition={{ type: "spring", stiffness: 620, damping: 18, mass: 0.6 }}
      onClick={async (event) => {
        setPlays((n) => n + 1);
        if (reduce) return;
        const el = event.currentTarget;
        const rect = el.getBoundingClientRect();
        const { default: confetti } = await import("canvas-confetti");
        confetti({
          particleCount: 68,
          spread: 56,
          startVelocity: 26,
          scalar: 0.78,
          ticks: 150,
          gravity: 1.05,
          origin: {
            x: (rect.left + rect.width / 2) / window.innerWidth,
            y: (rect.top + rect.height / 2) / window.innerHeight,
          },
          colors: colors(),
        });
      }}
    >
      <span className="resume-beam" aria-hidden="true" />
      {plays > 0 && (
        <span className="resume-check" aria-hidden="true">
          {/* Keyed on the click count so a second download redraws it. */}
          <svg key={plays} className="resume-tick" viewBox="0 0 18 18">
            <path d="M3.5 9.4 7.2 13.1 14.5 5.3" />
          </svg>
        </span>
      )}
      <span>{label}</span>
    </motion.a>
  );
}
