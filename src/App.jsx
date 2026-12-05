import { useEffect, useState } from "react";
import {
  certifications,
  education,
  principles,
  profile,
  projects,
  roles,
} from "./data.js";
import { technologies } from "./tech.js";

const portraits = [
  {
    src: "/satya-suit.png",
    alt: "Satya M in a suit",
    position: "center 30%",
  },
  {
    src: "/satya-natural.png",
    alt: "Satya M, casual portrait",
    position: "58% 12%",
  },
];

function Portrait() {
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

function TechIcon({ tech }) {
  const paths = tech.paths || [tech.path];
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths.map((d) => (
        <path key={d.slice(0, 32)} d={d} fill="currentColor" />
      ))}
    </svg>
  );
}

function Home({ onOpen }) {
  const [openRole, setOpenRole] = useState(roles[0].id);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <>
      <header className="nav">
        <a className="wordmark" href="#top" onClick={closeMenu}>
          <span className="mark" aria-hidden="true">
            S
          </span>
          Satya M
        </a>
        <nav className="nav-links" aria-label="Primary">
          <a href="#work">Work</a>
          <a href="#practice">Practice</a>
          <a href="#stack">Stack</a>
          <a href="#contact">Contact</a>
        </nav>
        <button
          className="menu-btn"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </header>

      {menuOpen && (
        <div id="mobile-menu" className="mobile-menu">
          <a href="#work" onClick={closeMenu}>
            Work
          </a>
          <a href="#practice" onClick={closeMenu}>
            Practice
          </a>
          <a href="#stack" onClick={closeMenu}>
            Stack
          </a>
          <a href="#contact" onClick={closeMenu}>
            Contact
          </a>
        </div>
      )}

      <main id="top">
        <section className="hero">
          <Portrait />
          <p className="eyebrow">
            {profile.role}
            <span> · </span>
            {profile.location}
          </p>
          <h1>
            I turn slow manual work into{" "}
            <em>production AI that answers in seconds.</em>
          </h1>
          <p className="lede">
            AI engineer with four years shipping LLM and RAG systems for
            publishing and learning products. I have taken copy-edit cycles
            from several minutes to under thirty seconds, and built generation
            pipelines that stay inside a schema, a style guide, and a budget.
          </p>
          <div className="hero-actions">
            <a className="btn" href="#work">
              Shipped work
            </a>
            <a className="btn ghost" href={profile.resume} download>
              Download CV
            </a>
          </div>
        </section>

        <section id="work" className="section">
          <div className="section-head">
            <h2>Shipped work</h2>
            <p>Four products at HurixDigital. Each one replaced a queue of manual steps.</p>
          </div>
          <ol className="projects">
            {projects.map((project) => (
              <li key={project.id}>
                <article className="project-row">
                  <span className="idx">{project.index}</span>
                  <div className="project-copy">
                    <h3>{project.name}</h3>
                    <p>{project.line}</p>
                  </div>
                  <button className="more" onClick={() => onOpen(project.id)}>
                    More information
                  </button>
                </article>
              </li>
            ))}
          </ol>
        </section>

        <section id="practice" className="section">
          <div className="section-head">
            <h2>How I work</h2>
            <p>
              The model is the middle of the system. The product is everything
              around it: latency, validation, and a person who can still say no.
            </p>
          </div>
          <ol className="principles">
            {principles.map((item) => (
              <li key={item.kicker}>
                <span>{item.kicker}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="section" aria-labelledby="experience-heading">
          <div className="section-head">
            <h2 id="experience-heading">Experience</h2>
            <p>
              Software engineer since June 2023. The work sits in document
              intelligence, course authoring, and accessibility at catalog scale.
            </p>
          </div>
          <ul className="roles">
            {roles.map((role) => {
              const open = openRole === role.id;
              return (
                <li key={role.id} className={open ? "open" : ""}>
                  <button
                    className="role-toggle"
                    aria-expanded={open}
                    onClick={() => setOpenRole(open ? "" : role.id)}
                  >
                    <span>
                      <strong>{role.company}</strong>
                      <em>{role.title}</em>
                    </span>
                    <span className="role-meta">
                      {role.dates}
                      <small>
                        {role.length} · {role.place}
                      </small>
                    </span>
                  </button>
                  {open && (
                    <div className="role-body">
                      <p>{role.blurb}</p>
                      <ul>
                        {role.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="facts">
            <article>
              <h3>Education</h3>
              <p>{education.degree}</p>
              <p className="muted">
                {education.school} · {education.dates} · {education.detail}
              </p>
            </article>
            <article>
              <h3>Certifications</h3>
              <ul>
                {certifications.map((cert) => (
                  <li key={cert.name}>
                    {cert.href ? (
                      <a href={cert.href} target="_blank" rel="noreferrer">
                        {cert.name}
                      </a>
                    ) : (
                      cert.name
                    )}
                    <small>{cert.note}</small>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        <section id="stack" className="section">
          <div className="stack-head">
            <h2>Technologies</h2>
            <p>{profile.years} of experience</p>
          </div>
          <ul className="tech-grid">
            {technologies.map((tech) => (
              <li key={tech.name}>
                <TechIcon tech={tech} />
                <span>{tech.name}</span>
              </li>
            ))}
          </ul>
          <p className="stack-note">
            The stack is the medium. I still have to understand the workflow,
            put a contract around the model, and watch it in production.
          </p>
        </section>
      </main>

      <footer id="contact" className="footer">
        <div>
          <p className="wordmark footer-name">Satya M</p>
          <p className="muted">
            {profile.role}
            <br />
            {profile.years} · {profile.since}
          </p>
        </div>
        <div>
          <h2>Contact</h2>
          <dl>
            <div>
              <dt>Location</dt>
              <dd>{profile.location}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={profile.phoneHref}>{profile.phone}</a>
              </dd>
            </div>
          </dl>
        </div>
        <div>
          <h2>Profiles</h2>
          <ul className="profiles">
            <li>
              <a href={profile.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={profile.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href={profile.resume} download>
                Resume PDF
              </a>
            </li>
          </ul>
        </div>
        <p className="copy">© {new Date().getFullYear()} Satya M</p>
      </footer>
    </>
  );
}

function CaseStudy({ project, onBack }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [project.id]);

  return (
    <>
      <header className="nav">
        <button className="back" onClick={onBack}>
          ← All work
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

export default function App() {
  const [activeId, setActiveId] = useState(null);
  const project = projects.find((item) => item.id === activeId);

  return (
    <div className="page">
      <a className="skip" href="#top">
        Skip to content
      </a>
      {project ? (
        <CaseStudy project={project} onBack={() => setActiveId(null)} />
      ) : (
        <Home onOpen={setActiveId} />
      )}
    </div>
  );
}
