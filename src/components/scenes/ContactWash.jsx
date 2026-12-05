import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

/** Pointer-reactive wash behind the contact band. WebGL1, so it stays a single quiet pass. */
export default function ContactWash() {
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
        dpr: Math.min(1.5, window.devicePixelRatio || 1),
        webgl: 1,
        depth: false,
        premultipliedAlpha: true,
      });
      const gl = renderer.gl;
      const canvas = gl.canvas;
      canvas.className = "contact-wash";
      host.appendChild(canvas);

      const geometry = new Triangle(gl);
      const program = new Program(gl, {
        vertex: VERT,
        fragment: `
          precision mediump float;
          uniform vec2 uPointer;
          uniform float uTime;
          uniform vec2 uResolution;
          void main() {
            vec2 uv = gl_FragCoord.xy / uResolution;
            vec2 p = uv - uPointer;
            float d = length(p);
            float pulse = 0.5 + 0.5 * sin(uTime * 0.6);
            float glow = smoothstep(0.55, 0.0, d) * (0.18 + 0.08 * pulse);
            vec3 color = vec3(0.76, 0.36, 0.16) * glow;
            gl_FragColor = vec4(color, glow);
          }
        `,
        uniforms: {
          uPointer: { value: [0.7, 0.4] },
          uTime: { value: 0 },
          uResolution: { value: [host.clientWidth, host.clientHeight] },
        },
      });
      const mesh = new Mesh(gl, { geometry, program });

      const resize = () => {
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        renderer.setSize(w, h);
        program.uniforms.uResolution.value = [w, h];
      };
      resize();

      const move = (event) => {
        const rect = host.getBoundingClientRect();
        program.uniforms.uPointer.value = [
          (event.clientX - rect.left) / rect.width,
          1 - (event.clientY - rect.top) / rect.height,
        ];
      };
      host.addEventListener("pointermove", move);

      let raf = 0;
      const loop = (t) => {
        program.uniforms.uTime.value = t * 0.001;
        renderer.render({ scene: mesh });
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      window.addEventListener("resize", resize);

      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        host.removeEventListener("pointermove", move);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
      };
    });

    return () => {
      dead = true;
      cleanup();
    };
  }, []);

  return <div className="contact-wash-host" ref={hostRef} />;
}
