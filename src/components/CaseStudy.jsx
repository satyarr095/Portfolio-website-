import { useEffect } from "react";
import Arrow from "./Arrow.jsx";

export default function CaseStudy({ project, onBack }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [project.id]);

  return (
    <>
      <header className="nav">
        <button className="back" onClick={onBack}>
          <Arrow dir="left" /> All work
        </button>
        <span className="idx case-idx">{project.index}</span>
      </header>
      <article className="case">
        <p className="eyebrow">HurixDigital · Software engineer</p>
        <h1>{project.name}</h1>
        <p className="lede">{project.summary}</p>
        <p className="outcome">{project.outcome}</p>

        <section>
          <h2>The constraint</h2>
          <p>{project.problem}</p>
        </section>
        <section>
          <h2>What I built</h2>
          <ul>
            {project.built.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Stack</h2>
          <ul className="chips">
            {project.stack.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        </section>
        <button className="btn" onClick={onBack}>
          Back to the index
        </button>
      </article>
    </>
  );
}
