import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { initSmoothScroll } from "./lib/smoothScroll.js";
import "./styles/global.css";
import "lenis/dist/lenis.css";

try {
  const saved = localStorage.getItem("theme");
  document.documentElement.dataset.theme = saved === "dark" ? "dark" : "light";
} catch {
  document.documentElement.dataset.theme = "light";
}

initSmoothScroll();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
