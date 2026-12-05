import { useEffect, useState } from "react";
import suit from "../assets/images/satya-suit.webp";
import {
  certifications,
  education,
  principles,
  profile,
  roles,
} from "../data/site.js";
import { technologies } from "../data/tech.js";
import Hero from "./Hero.jsx";
import OrbitProjects from "./OrbitProjects.jsx";
import PixelReveal from "./PixelReveal.jsx";
import TechIcon from "./TechIcon.jsx";

const PRACTICE_FACE = [{ src: suit, alt: "Satya M", focal: [0.5, 0.24] }];

export default function Home({ onOpen }) {
  const [openRole, setOpenRole] = useState(roles[0].id);
  const [menuOpen, setMenuOpen] = useState(false);

  /* The nav is sticky, so it occupies flow space and pushes the hero's
     stage down by its own height. Publish that height so the stage can
     pull itself back up and still fill exactly one viewport. */
  useEffect(() => {
    const nav = document.querySelector(".nav");
    if (!nav) return undefined;
    const set = () =>
      document.documentElement.style.setProperty(
        "--nav-h",
        `${Math.round(nav.getBoundingClientRect().height)}px`
      );
    set();
    const ro = window.ResizeObserver ? new ResizeObserver(set) : null;
    ro?.observe(nav);
    window.addEventListener("resize", set);
    if (document.fonts) document.fonts.ready.then(set).catch(() => {});
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", set);
    };
  }, []);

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
        <Hero />

        <OrbitProjects onOpen={onOpen} />

        <section id="practice" className="section">
          <div className="section-head">
            <h2>How I work</h2>
            <p>
              The model is the middle of the system. The product is everything
              around it: latency, validation, and a person who can still say no.
            </p>
          </div>
          <div className="practice-grid">
            <ol className="principles">
              {principles.map((item) => (
                <li key={item.kicker}>
                  <span>{item.kicker}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </li>
              ))}
            </ol>
            <PixelReveal
              sources={PRACTICE_FACE}
              className="practice-face"
              strength={20}
              label="Portrait of Satya M"
              caption="Chennai, India"
            />
          </div>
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
              <a href={profile.resume} download="Satya_M_AI_Engineer_Resume.pdf">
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
