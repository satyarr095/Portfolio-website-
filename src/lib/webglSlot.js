import { createContext, createElement, useContext, useEffect, useMemo, useRef, useState } from "react";

const SlotContext = createContext(null);

const THRESHOLDS = [0, 0.05, 0.1, 0.15, 0.2, 0.35, 0.5, 0.75, 1];

/**
 * One WebGL context for the page. Hero, the stack field, and the contact
 * wash report how much of themselves is visible; the most relevant one
 * is allowed to mount.
 */
export function WebGLBoundary({ disabled = false, children }) {
  const ratios = useRef(new Map());
  const [owner, setOwner] = useState(null);

  const report = useMemo(() => {
    if (disabled) return () => {};
    return (id, ratio) => {
      ratios.current.set(id, ratio);
      const contact = ratios.current.get("contact") || 0;
      let next = null;
      if (contact > 0.45) next = "contact";
      else {
        let best = 0.18;
        for (const key of ["stack"]) {
          const value = ratios.current.get(key) || 0;
          if (value > best) {
            best = value;
            next = key;
          }
        }
      }
      setOwner((current) => (current === next ? current : next));
    };
  }, [disabled]);

  const value = useMemo(() => ({ owner: disabled ? null : owner, report }), [disabled, owner, report]);

  return createElement(SlotContext.Provider, { value }, children);
}

export function useSlotTarget(id) {
  const ctx = useContext(SlotContext);
  const ref = useRef(null);

  const report = ctx?.report;

  useEffect(() => {
    const el = ref.current;
    if (!el || !report) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => report(id, entry.isIntersecting ? entry.intersectionRatio : 0),
      { threshold: THRESHOLDS }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [report, id]);

  return [ref, ctx?.owner === id];
}
