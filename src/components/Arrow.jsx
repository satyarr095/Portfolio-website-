/** The site's one arrow. 1.5px stroke, round caps — matches the UI weight. */
export default function Arrow({ dir = "right" }) {
  return (
    <svg
      className={`arrow arrow-${dir}`}
      viewBox="0 0 16 16"
      width="15"
      height="15"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 8h11" />
      <path d="M9 3.5 13.5 8 9 12.5" />
    </svg>
  );
}
