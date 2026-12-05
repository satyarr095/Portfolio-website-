import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;
uniform float uTime;
uniform vec2 uResolution;
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 p = uv - 0.5;
  p.x *= uResolution.x / max(1.0, uResolution.y);
  float d = length(p);
  float wave = 0.5 + 0.5 * sin(p.x * 7.0 + uTime * 0.35);
  float glow = smoothstep(0.72, 0.05, d) * (0.22 + 0.18 * wave);
  gl_FragColor = vec4(vec3(0.76, 0.32, 0.12) * glow, glow * 0.85);
}
`;

/**
 * One quiet shader plane behind the stack grid. Mounted only while the
 * stack section owns the page's WebGL slot, and parked when it scrolls
 * away. A single full-screen triangle through ogl — the same tiny
 * renderer the contact wash uses — rather than a scene graph.
 */
export default function StackField() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let dead = false;
    let cleanup = () => {};

    import("ogl").then(({ Renderer, Triangle, Program, Mesh }) => {
      if (dead) return;

      const renderer = new Renderer({
        alpha: true,
        antialias: false,
        dpr: Math.min(1.25, window.devicePixelRatio || 1),
        webgl: 1,
        depth: false,
        premultipliedAlpha: true,
      });
      const gl = renderer.gl;
      const canvas = gl.canvas;
      canvas.className = "stack-field";
      host.appendChild(canvas);

      const program = new Program(gl, {
        vertex: VERT,
        fragment: FRAG,
        uniforms: {
          uTime: { value: 0 },
          uResolution: { value: [1, 1] },
        },
      });
      const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

      const resize = () => {
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        renderer.setSize(w, h);
        program.uniforms.uResolution.value = [gl.drawingBufferWidth, gl.drawingBufferHeight];
      };
      resize();
      window.addEventListener("resize", resize);

      let raf = 0;
      const loop = (t) => {
        program.uniforms.uTime.value = t * 0.001;
        renderer.render({ scene: mesh });
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);

      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
      };
    });

    return () => {
      dead = true;
      cleanup();
    };
  }, []);

  return <div className="stack-host" ref={hostRef} aria-hidden="true" />;
}
