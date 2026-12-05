import { useEffect, useState } from "react";
import natural from "../assets/images/satya-natural.png";
import suit from "../assets/images/satya-suit.png";

const portraits = [
  {
    src: suit,
    alt: "Satya M in a suit",
    position: "center 30%",
  },
  {
    src: natural,
    alt: "Satya M, casual portrait",
    position: "58% 12%",
  },
];

export default function Portrait() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return undefined;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % portraits.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <div
      className="portrait"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="portrait-halo" aria-hidden="true" />
      <div className="portrait-frame">
        {portraits.map((photo, photoIndex) => (
          <img
            key={photo.src}
            src={photo.src}
            alt={photoIndex === index ? photo.alt : ""}
            className={photoIndex === index ? "show" : ""}
            style={{ objectPosition: photo.position }}
          />
        ))}
      </div>
      <div className="portrait-dots" role="tablist" aria-label="Photos">
        {portraits.map((photo, photoIndex) => (
          <button
            key={photo.src}
            type="button"
            role="tab"
            aria-selected={photoIndex === index}
            aria-label={`Photo ${photoIndex + 1} of ${portraits.length}`}
            className={photoIndex === index ? "on" : ""}
            onClick={() => setIndex(photoIndex)}
          />
        ))}
      </div>
    </div>
  );
}
