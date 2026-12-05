import { useEffect } from "react";
import { ArrowIcon } from "./Icons.jsx";

export default function CaseStudy({ project, onBack }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [project.id]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onBack();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack]);

  return (
    <article className="case">
      <header className="nav">
        <button className="back" onClick={onBack}>
          <ArrowIcon />
          All work
        </button>
        <span className="idx case-idx">{project.index}</span>
      </header>
      <div className="case-body">
        <p className="eyebrow enter" style={{ "--stagger": 0 }}>
          HurixDigital · Software engineer
        </p>
        <h1 className="enter" style={{ "--stagger": 1 }}>
          {project.name}
        </h1>
        <p className="lede enter" style={{ "--stagger": 2 }}>
          {project.summary}
        </p>
        <p className="outcome enter" style={{ "--stagger": 3 }}>
          {project.outcome}
        </p>

        <section className="enter" style={{ "--stagger": 4 }}>
          <h2>The constraint</h2>
          <p>{project.problem}</p>
        </section>
        <section className="enter" style={{ "--stagger": 5 }}>
          <h2>What I built</h2>
          <ul>
            {project.built.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="enter" style={{ "--stagger": 6 }}>
          <h2>Stack</h2>
          <ul className="chips">
            {project.stack.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        </section>
        <button className="btn back enter" style={{ "--stagger": 7 }} onClick={onBack}>
          <ArrowIcon />
          Back to the index
        </button>
      </div>
    </article>
  );
}
