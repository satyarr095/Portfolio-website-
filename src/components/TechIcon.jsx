/**
 * One technology, as a plate in its own brand colour with the mark
 * knocked out of it.
 *
 * Painting the marks straight onto the page would hide a third of them:
 * JavaScript yellow and React cyan vanish on paper, Express and Cursor
 * black vanish in the dark theme. On its own plate each mark is legible
 * in both, the colour survives intact, and the grid picks up the block
 * mosaic the hero portrait is built from.
 */
export default function TechIcon({ tech }) {
  const paths = tech.paths || [tech.path];
  return (
    <span
      className="tech-chip"
      style={{ "--brand": tech.hex, "--brand-ink": tech.ink }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24">
        {paths.map((d) => (
          <path key={d.slice(0, 32)} d={d} fill="currentColor" />
        ))}
      </svg>
    </span>
  );
}
