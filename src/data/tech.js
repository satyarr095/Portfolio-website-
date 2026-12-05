import {
  siClaude,
  siCursor,
  siDocker,
  siExpress,
  siFastapi,
  siGit,
  siGooglegemini,
  siJavascript,
  siLangchain,
  siLanggraph,
  siMysql,
  siNodedotjs,
  siPostgresql,
  siPython,
  siReact,
  siTypescript,
} from "simple-icons";
import { awsPaths, openaiPaths } from "./brandIcons.js";

/**
 * Relative luminance, per WCAG. Used once at module load to decide
 * whether each brand plate wants a light or a dark glyph knocked out
 * of it — a tile has to read in both themes, and the only reliable
 * reference is the plate's own colour, not the page behind it.
 */
function luminance(hex) {
  const channel = (i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

const PAPER = "#fffaf4";
const INK = "#15110e";

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Whichever of ink or paper stands out further from the plate. */
function knockout(hex) {
  return contrast(hex, PAPER.slice(1)) >= contrast(hex, INK.slice(1)) ? PAPER : INK;
}

function tech(name, hex, icon) {
  return {
    name,
    hex: `#${hex}`,
    ink: knockout(hex),
    ...(Array.isArray(icon) ? { paths: icon } : { path: icon }),
  };
}

/* Official brand colours. AWS and OpenAI carry their own paths because
   simple-icons no longer ships them. */
export const technologies = [
  tech("JavaScript", siJavascript.hex, siJavascript.path),
  tech("TypeScript", siTypescript.hex, siTypescript.path),
  tech("Python", siPython.hex, siPython.path),
  tech("React", siReact.hex, siReact.path),
  tech("Node.js", siNodedotjs.hex, siNodedotjs.path),
  tech("Express", siExpress.hex, siExpress.path),
  tech("FastAPI", siFastapi.hex, siFastapi.path),
  tech("PostgreSQL", siPostgresql.hex, siPostgresql.path),
  tech("MySQL", siMysql.hex, siMysql.path),
  tech("Docker", siDocker.hex, siDocker.path),
  tech("Git", siGit.hex, siGit.path),
  tech("AWS", "FF9900", awsPaths),
  tech("OpenAI", "412991", openaiPaths),
  tech("Claude", siClaude.hex, siClaude.path),
  tech("Gemini", siGooglegemini.hex, siGooglegemini.path),
  tech("LangChain", siLangchain.hex, siLangchain.path),
  tech("LangGraph", siLanggraph.hex, siLanggraph.path),
  tech("Cursor", siCursor.hex, siCursor.path),
];
