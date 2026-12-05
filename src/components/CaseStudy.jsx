import Arrow from "./Arrow.jsx";

export default function CaseStudy({ project, onBack }) {
  return (
    <>
      <header className="nav case-nav">
        <button className="back" onClick={onBack}>
          <Arrow dir="left" /> All work
        </button>
        <span className="idx case-idx">{project.index}</span>
      </header>
      <main id="top">
        <article className="case">
          <h1>{project.name}</h1>
          <p className="lede">{project.summary}</p>
          <p className="case-meta">HurixDigital · Software engineer</p>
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
          {/* Same destination as the bar above, so it carries the same
              name and the same arrow. */}
          <button className="btn" onClick={onBack}>
            <Arrow dir="left" />
            Back to all work
          </button>
        </article>
      </main>
    </>
  );
}
