import { useEffect, useRef, useState } from "react";
import { clamp, reducedMotion } from "../lib/fx.js";

/**
 * Press and hold lifts the portrait and blurs the page behind it.
 * A phone tilt, where the browser allows it, leans the same frame.
 */
export default function PracticePortrait({ children }) {
  const rootRef = useRef(null);
  const timerRef = useRef(0);
  const [open, setOpen] = useState(false);
  const reduce = reducedMotion();

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (reduce) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;

    let granted = false;
    const frame = () => root.querySelector(".pixel-reveal-frame");

    const onOrientation = (event) => {
      const el = frame();
      if (!el || event.beta == null || event.gamma == null) return;
      const rx = clamp(event.beta / 7, -8, 8);
      const ry = clamp(event.gamma / 5, -10, 10);
      el.style.transform = `rotateX(${-rx}deg) rotateY(${ry}deg)`;
    };

    async function enable() {
      if (granted) return;
      const Orientation = window.DeviceOrientationEvent;
      if (Orientation && typeof Orientation.requestPermission === "function") {
        try {
          const result = await Orientation.requestPermission();
          if (result !== "granted") return;
        } catch {
          return;
        }
      }
      granted = true;
      window.addEventListener("deviceorientation", onOrientation);
    }

    const node = root;
    node.addEventListener("pointerdown", enable);
    if (!(window.DeviceOrientationEvent && window.DeviceOrientationEvent.requestPermission)) {
      window.addEventListener("deviceorientation", onOrientation);
      granted = true;
    }

    return () => {
      node.removeEventListener("pointerdown", enable);
      window.removeEventListener("deviceorientation", onOrientation);
    };
  }, [reduce]);

  function onPointerDown() {
    if (reduce) {
      setOpen((value) => !value);
      return;
    }
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setOpen(true), 460);
  }

  function onPointerEnd() {
    window.clearTimeout(timerRef.current);
    if (!reduce) setOpen(false);
  }

  return (
    <div
      ref={rootRef}
      className={`hold-peek${open ? " is-open" : ""}`}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerEnd}
      onPointerLeave={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      {open && <div className="hold-veil" />}
      <div className="hold-target">{children}</div>
      <p className="hold-hint">{reduce ? "Tap to peek" : "Press and hold to peek"}</p>
    </div>
  );
}
