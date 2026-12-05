import { useState } from "react";
import { motion } from "motion/react";

const RAYS = [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return {
    deg,
    x1: 12 + Math.cos(a) * 5.6,
    y1: 12 + Math.sin(a) * 5.6,
    x2: 12 + Math.cos(a) * 8.2,
    y2: 12 + Math.sin(a) * 8.2,
  };
});

function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    /* private mode */
  }
}

/** The sun retracts its rays and the disc is bitten into a crescent. */
export default function ThemeToggle() {
  const [dark, setDark] = useState(
    () => document.documentElement.dataset.theme === "dark"
  );

  function toggle() {
    const next = !dark;
    setDark(next);
    applyTheme(next);
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {RAYS.map((ray) => (
          <motion.line
            key={ray.deg}
            x1={ray.x1}
            y1={ray.y1}
            x2={ray.x2}
            y2={ray.y2}
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            animate={{ opacity: dark ? 0 : 1 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
          />
        ))}
        <mask id="theme-moon">
          <rect width="24" height="24" fill="white" />
          <motion.circle
            cy="11"
            r="5.4"
            fill="black"
            animate={{ cx: dark ? 15.6 : 30 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
          />
        </mask>
        <motion.circle
          cx="12"
          cy="12"
          fill="currentColor"
          mask="url(#theme-moon)"
          animate={{ r: dark ? 6.3 : 4.1 }}
          transition={{ type: "spring", stiffness: 280, damping: 22 }}
        />
      </svg>
    </button>
  );
}
