import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import suit from "../assets/images/satya-suit.webp";
import {
  certifications,
  education,
  principles,
  profile,
  roles,
} from "../data/site.js";
import { technologies } from "../data/tech.js";
import { reducedMotion } from "../lib/fx.js";
import Credential from "./Credential.jsx";
import Hero from "./Hero.jsx";
import OrbitProjects from "./OrbitProjects.jsx";
import PixelReveal from "./PixelReveal.jsx";
import PracticePortrait from "./PracticePortrait.jsx";
import ResumeButton from "./ResumeButton.jsx";
import Role from "./Role.jsx";
import { GrainScene } from "./scenes/index.jsx";
import TechIcon from "./TechIcon.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

const PRACTICE_FACE = [{ src: suit, alt: "Satya M", focal: [0.5, 0.24] }];

export default function Home({ onOpen }) {
  const rootRef = useRef(null);
  const [openRole, setOpenRole] = useState(roles[0].id);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      gsap.utils.toArray(".rise").forEach((el) => {
        /* `opacity`, not `autoAlpha`. autoAlpha also sets
           visibility:hidden, which takes the section out of the tab
           order — and since the reveal only fires on scroll, and the
           scroll only happens if something inside can take focus, a
           keyboard visitor could never reach anything below the hero. */
        const tween = gsap.from(el, {
          opacity: 0,
          y: 22,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });

        /* Tabbing into a section the scroll has not reached yet reveals
           it at once, rather than parking focus on invisible content. */
        el.addEventListener("focusin", () => tween.progress(1), { once: true });
      });

      /* The stack lands after its section does: eighteen brand plates
         popping in one after another, which is the same block mosaic
         the hero portrait resolves out of. */
      const chips = gsap.utils.toArray(".tech-grid li");
      if (chips.length) {
        gsap.from(chips, {
          scale: 0.5,
          opacity: 0,
          duration: 0.5,
          ease: "back.out(1.8)",
          stagger: { each: 0.03, from: "start" },
          scrollTrigger: {
            trigger: ".tech-grid",
            start: "top 80%",
            once: true,
          },
        });
      }
    },
    { scope: rootRef }
  );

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

  return (
    <div ref={rootRef}>
      <header className="nav">
        <a className="wordmark" href="#top">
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
        <div className="nav-end">
          <ThemeToggle />
        </div>
      </header>

      <main id="top">
        <Hero />

        <OrbitProjects onOpen={onOpen} />

        <section id="practice" className="section rise">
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
                <li key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </li>
              ))}
            </ol>
            <PracticePortrait>
              <PixelReveal
                sources={PRACTICE_FACE}
                className="practice-face"
                strength={20}
                label="Portrait of Satya M"
                caption="Chennai, India"
              />
            </PracticePortrait>
          </div>
        </section>

        <section className="section rise grain-section" aria-labelledby="experience-heading">
          <GrainScene />
          <div className="section-head">
            <h2 id="experience-heading">Experience</h2>
            <p>
              Software engineer since June 2023. The work sits in document
              intelligence, course authoring, and accessibility at catalog scale.
            </p>
          </div>
          <ul className="roles">
            {roles.map((role) => (
              <Role
                key={role.id}
                role={role}
                open={openRole === role.id}
                onToggle={() => setOpenRole(openRole === role.id ? "" : role.id)}
              />
            ))}
          </ul>

          <div className="facts">
            <article className="fact-education">
              <h3>Education</h3>
              <div>
                <p>{education.degree}</p>
                <p className="muted">
                  {education.school} · {education.dates} · {education.detail}
                </p>
              </div>
            </article>

            <article className="fact-creds">
              <h3>Certifications</h3>
              <ul className="cred-list">
                {certifications.map((cert) => (
                  <li key={cert.id}>
                    <Credential cert={cert} />
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        <section id="stack" className="section stack-section rise">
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

      <footer id="contact" className="footer rise">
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
              <ResumeButton label="Resume PDF" />
            </li>
          </ul>
        </div>
        <p className="copy">© {new Date().getFullYear()} Satya M</p>
      </footer>
    </div>
  );
}
