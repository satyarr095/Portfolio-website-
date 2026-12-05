/**
 * Scroll-FX primitives.
 *
 * Everything here is vanilla rAF + imperative DOM writes. No animation
 * library, and deliberately no React state per frame: a scroll-linked
 * effect that re-renders the tree 60 times a second drops frames on a
 * phone. Components subscribe with a render callback and write straight
 * to style / canvas.
 */

export const TAU = Math.PI * 2;

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Progress of `p` across the window [a, b], clamped to 0..1. */
export const seg = (p, a, b) => clamp((p - a) / (b - a));

/** Cubic in-out. */
export const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Cubic out — for things that arrive. */
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);

/** Smoothstep, for crossfades that should not have a linear seam. */
export const smooth = (t) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

export const lerp = (a, b, t) => a + (b - a) * t;

/** A 0 -> 1 -> 0 bell across [a, b]. The pixelation curve. */
export const bell = (p, a, b) => Math.sin(Math.PI * seg(p, a, b));

export const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const viewportH = () => window.innerHeight || document.documentElement.clientHeight;

/**
 * One shared rAF loop for the whole page, and one that actually stops.
 *
 * A subscriber returns `false` to mean "I am settled, nothing changed".
 * When every subscriber says that, the loop ends and the page goes
 * genuinely idle — no wasted frames while someone reads, and no battery
 * drain in a background tab. Any scroll, resize, pointer move, or tab
 * focus restarts it.
 */
const subs = new Set();
let running = false;
let wired = false;

function frame(now) {
  let active = false;
  for (const fn of subs) {
    try {
      if (fn(now) !== false) active = true;
    } catch {
      /* one broken effect must not kill the loop */
    }
  }
  if (subs.size && active) requestAnimationFrame(frame);
  else running = false;
}

/** Restart the loop. Cheap and idempotent. */
export function kick() {
  if (running || !subs.size) return;
  running = true;
  requestAnimationFrame(frame);
}

function wire() {
  if (wired) return;
  wired = true;
  const k = () => kick();
  window.addEventListener("scroll", k, { passive: true });
  window.addEventListener("resize", k);
  window.addEventListener("pointermove", k, { passive: true });
  window.addEventListener("load", k);
  document.addEventListener("visibilitychange", k);
}

export function onFrame(fn) {
  subs.add(fn);
  wire();
  kick();
  return () => subs.delete(fn);
}

/**
 * Scroll progress of a tall element through the viewport, 0 at the moment
 * its top hits the top of the screen, 1 when its bottom does. This is the
 * measurement a sticky "scroll stage" needs:
 *
 *     p = -rect.top / (rect.height - viewportHeight)
 *
 * The value is lerped toward its target so a trackpad fling reads as
 * momentum rather than a jump. Returns an unsubscribe.
 *
 * @param el      the tall section
 * @param render  (progress, rect) => void — write to the DOM here
 * @param opts.ease  lerp factor, 0..1 (lower = heavier)
 */
export function trackScroll(el, render, opts = {}) {
  const ease = opts.ease ?? 0.14;
  const reduce = reducedMotion();
  /* -1 means "not measured yet". The first frame snaps to wherever the
     page already is — a reload halfway down, or a #hash deep link, must
     not animate up from the top. */
  let cur = -1;
  let last = -1;
  let settled = false;
  let dirty = true;

  const markDirty = () => {
    dirty = true;
    settled = false;
    kick();
  };
  window.addEventListener("resize", markDirty);
  if (document.fonts) document.fonts.ready.then(markDirty).catch(() => {});

  const stop = onFrame(() => {
    if (document.hidden) return false;

    const rect = el.getBoundingClientRect();
    const vh = viewportH();

    // Off-screen: park the effect at the nearest end and stop drawing.
    if (rect.bottom < -240 || rect.top > vh + 240) {
      const park = rect.top > 0 ? 0 : 1;
      if (!settled || last !== park) {
        cur = park;
        render(park, rect);
        last = park;
        settled = true;
      }
      return false;
    }

    const span = rect.height - vh;
    const target = clamp(span > 8 ? -rect.top / span : rect.top <= 0 ? 1 : 0);

    /* A jump bigger than a third of the section's range is a teleport,
       not a scroll — an anchor link, a scrollbar drag, a restored
       position. Easing through it plays states the visitor never
       scrolled past, so snap instead. */
    const delta = target - cur;
    cur = reduce || cur < 0 || Math.abs(delta) > 0.33 ? target : cur + delta * ease;
    if (Math.abs(target - cur) < 0.0004) cur = target;

    const q = Math.round(cur * 2000) / 2000;
    if (!dirty && q === last && cur === target) return false;

    render(cur, rect);
    last = q;
    dirty = false;
    return cur !== target;
  });

  return () => {
    stop();
    window.removeEventListener("resize", markDirty);
  };
}

/**
 * Normalised pointer position (-0.5..0.5) smoothed over time, for parallax.
 * Pointer-coarse devices never fire, so the layers simply stay put.
 */
export function trackPointer(render, opts = {}) {
  const ease = opts.ease ?? 0.06;
  if (reducedMotion() || window.matchMedia("(pointer: coarse)").matches) {
    render(0, 0);
    return () => {};
  }

  let tx = 0;
  let ty = 0;
  let x = 0;
  let y = 0;

  const move = (e) => {
    tx = e.clientX / window.innerWidth - 0.5;
    ty = e.clientY / viewportH() - 0.5;
  };
  window.addEventListener("pointermove", move, { passive: true });

  const stop = onFrame(() => {
    if (document.hidden) return false;
    const dx = tx - x;
    const dy = ty - y;
    if (Math.abs(dx) < 0.0004 && Math.abs(dy) < 0.0004) return false;
    x += dx * ease;
    y += dy * ease;
    render(x, y);
    return true;
  });

  return () => {
    stop();
    window.removeEventListener("pointermove", move);
  };
}

/** Fire `fn` once when `el` is near the viewport. For deferred setup. */
export function whenNear(el, fn, margin = "420px 0px") {
  if (!("IntersectionObserver" in window)) {
    fn();
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      fn();
    },
    { rootMargin: margin }
  );
  io.observe(el);
  return () => io.disconnect();
}

/**
 * Progress of a normal-sized element passing through the viewport:
 * 0 when its top is at the bottom edge, ~0.5 when it is centred, 1 when
 * its bottom has left the top edge. `trackScroll` is for tall sticky
 * stages and degenerates to a 0/1 switch on short elements; this is the
 * one to use for an image sitting in the flow.
 */
export function trackPass(el, render, opts = {}) {
  const ease = opts.ease ?? 0.18;
  const reduce = reducedMotion();
  let cur = -1;

  let last = -1;
  const stop = onFrame(() => {
    if (document.hidden) return false;

    const rect = el.getBoundingClientRect();
    const vh = viewportH();

    if (rect.bottom < -200 || rect.top > vh + 200) return false;

    const span = vh + rect.height;
    const target = clamp((vh - rect.top) / span);

    const delta = target - cur;
    cur = cur < 0 || reduce || Math.abs(delta) > 0.33 ? target : cur + delta * ease;
    if (Math.abs(target - cur) < 0.0004) cur = target;

    if (cur === target && Math.abs(cur - last) < 0.0004) return false;
    last = cur;
    render(cur, rect);
    return cur !== target;
  });

  return stop;
}
