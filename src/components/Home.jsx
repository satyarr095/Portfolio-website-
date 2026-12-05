import { useEffect, useState } from "react";
import {
  certifications,
  education,
  principles,
  profile,
  projects,
  roles,
} from "../data/site.js";
import { technologies } from "../data/tech.js";
import { ArrowIcon, CheckIcon, CopyIcon } from "./Icons.jsx";
import LiquidField from "./LiquidField.jsx";
import Portrait from "./Portrait.jsx";
import TechIcon from "./TechIcon.jsx";

const title = ["I turn slow", "manual work into", "production AI that"];

const proof = [
  { value: "<30s", label: "Copy-edit response" },
  { value: "85%", label: "Less authoring time" },
  { value: "1,000+", label: "Page documents" },
  { value: "100k+", label: "Images described" },
];

export default function Home({ onOpen }) {
  const [openRole, setOpenRole] = useState(roles[0].id);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  }

  return (
    <>
      <header className="nav">
        <a className="wordmark" href="#top" onClick={() => setMenuOpen(false)}>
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
          <a className="nav-cv" href={profile.resume} download="Satya_M_AI_Engineer_Resume.pdf">
            Download CV
            <ArrowIcon />
          </a>
        </nav>
        <button
          className={`menu-btn ${menuOpen ? "is-open" : ""}`}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span className="sr">{menuOpen ? "Close menu" : "Open menu"}</span>
        </button>
      </header>

      <div
        id="mobile-menu"
        className={`mobile-menu ${menuOpen ? "open" : ""}`}
        aria-hidden={!menuOpen}
        inert={menuOpen ? undefined : true}
      >
        {[
          ["#work", "Work"],
          ["#practice", "Practice"],
          ["#stack", "Stack"],
          ["#contact", "Contact"],
        ].map(([href, label], index) => (
          <a key={href} href={href} style={{ "--stagger": index }} onClick={() => setMenuOpen(false)}>
            {label}
          </a>
        ))}
      </div>

      <main id="top">
        <section className="hero">
          <LiquidField />
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="eyebrow enter" style={{ "--stagger": 0 }}>
                {profile.role}
                <span aria-hidden="true"> · </span>
                {profile.location}
              </p>
              <h1>
                {title.map((line, index) => (
                  <span key={line} className="line enter" style={{ "--stagger": index + 1 }}>
                    {line}
                  </span>
                ))}
                <span className="line enter accent-line" style={{ "--stagger": 4 }}>
                  answers in seconds.
                </span>
              </h1>
              <p className="lede enter" style={{ "--stagger": 5 }}>
                Four years shipping LLM and RAG systems for publishing and learning. Copy-edit cycles that used to take several minutes now return in under thirty seconds. Generation stays inside a schema, a style guide, and a budget.
              </p>
              <div className="hero-actions enter" style={{ "--stagger": 6 }}>
                <a className="btn" href="#work">
                  Shipped work
                  <ArrowIcon />
                </a>
                <a className="btn ghost" href={profile.resume} download="Satya_M_AI_Engineer_Resume.pdf">
                  Download CV
                </a>
              </div>
            </div>
            <div className="enter hero-portrait" style={{ "--stagger": 2 }}>
              <Portrait />
            </div>
          </div>
          <dl className="proof enter" style={{ "--stagger": 7 }}>
            {proof.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="work" className="section">
          <div className="section-head">
            <p className="kicker">01 — Work</p>
            <h2>Four products. Each one replaced a queue.</h2>
            <p>Shipped at HurixDigital. The model sits in the middle. The product is the path around it.</p>
          </div>
          <ol className="projects">
            {projects.map((project) => (
              <li key={project.id}>
                <button className="project-card" onClick={() => onOpen(project.id)}>
                  <span className="idx">{project.index}</span>
                  <span className="project-copy">
                    <span className="project-name">{project.name}</span>
                    <span className="project-line">{project.line}</span>
                  </span>
                  <span className="metric">{project.outcome}</span>
                  <ArrowIcon />
                </button>
              </li>
            ))}
          </ol>
        </section>

        <section id="practice" className="section">
          <div className="section-head">
            <p className="kicker">02 — Practice</p>
            <h2>How the system stays trustworthy.</h2>
            <p>Latency, a contract around the model, and a person who can still say no.</p>
          </div>
          <ol className="principles">
            {principles.map((item) => (
              <li key={item.kicker}>
                <span className="idx">{item.kicker}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="section" aria-labelledby="experience-heading">
          <div className="section-head">
            <p className="kicker">03 — Experience</p>
            <h2 id="experience-heading">Software engineer since June 2023.</h2>
            <p>Document intelligence, course authoring, and accessibility at catalog scale. {profile.years} · {profile.since}.</p>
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
                    <span className={`chev ${open ? "on" : ""}`} aria-hidden="true" />
                  </button>
                  <div className={`role-panel ${open ? "open" : ""}`}>
                    <div className="role-panel-inner">
                      <div className="role-body">
                        <p>{role.blurb}</p>
                        <ul>
                          {role.points.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="facts">
            <article>
              <h3>Education</h3>
              <p>{education.degree}</p>
              <p className="muted">
                {education.school}
                <br />
                {education.dates} · {education.detail}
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
                        <ArrowIcon />
                      </a>
                    ) : (
                      <span>{cert.name}</span>
                    )}
                    <small>{cert.note}</small>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        <section id="stack" className="section">
          <div className="section-head">
            <p className="kicker">04 — Stack</p>
            <h2>Technologies</h2>
            <p>{profile.years} of experience. The stack is the medium. The work is the workflow, the contract, and production.</p>
          </div>
          <ul className="tech-grid">
            {technologies.map((tech) => (
              <li key={tech.name}>
                <span className="tech-well">
                  <TechIcon tech={tech} />
                </span>
                <span>{tech.name}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer id="contact" className="footer">
        <div>
          <p className="footer-name">Satya M</p>
          <p className="muted">
            {profile.role}
            <br />
            {profile.years} · {profile.since}
          </p>
        </div>
        <div>
          <h2>Contact</h2>
          <dl className="contact-list">
            <div>
              <dt>Location</dt>
              <dd>{profile.location}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <button className="copy-btn" type="button" onClick={copyEmail}>
                  <span className="icon-swap" aria-hidden="true">
                    <span className={copied ? "off" : ""}>
                      <CopyIcon />
                    </span>
                    <span className={copied ? "" : "off"}>
                      <CheckIcon />
                    </span>
                  </span>
                  <span aria-live="polite">{copied ? "Copied" : profile.email}</span>
                </button>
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
                <ArrowIcon />
              </a>
            </li>
            <li>
              <a href={profile.github} target="_blank" rel="noreferrer">
                GitHub
                <ArrowIcon />
              </a>
            </li>
            <li>
              <a href={profile.resume} download="Satya_M_AI_Engineer_Resume.pdf">
                Resume PDF
                <ArrowIcon />
              </a>
            </li>
          </ul>
        </div>
        <p className="copy">© {new Date().getFullYear()} Satya M</p>
      </footer>
    </>
  );
}
