export default function TechIcon({ tech }) {
  const paths = tech.paths || [tech.path];
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths.map((d) => (
        <path key={d.slice(0, 32)} d={d} fill="currentColor" />
      ))}
    </svg>
  );
}
