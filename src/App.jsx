import { useState } from "react";
import CaseStudy from "./components/CaseStudy.jsx";
import Home from "./components/Home.jsx";
import { projects } from "./data/site.js";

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
