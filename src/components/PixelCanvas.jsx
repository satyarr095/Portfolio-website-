import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { clamp, easeIO } from "../lib/fx.js";

/**
 * A canvas that draws one or two images as a mosaic whose block size is
 * driven from outside, and crossfades between them.
 *
 * How the pixelation works: the image is drawn into a tiny offscreen
 * canvas — `cols x rows`, a couple of dozen pixels across at full effect —
 * and that buffer is scaled back up to full size. Two ways up, picked by
 * how chunky the blocks are:
 *
 *   - chunky (cell >= 7px): read the buffer back and paint each pixel as
 *     one fillRect with a small gap, so it reads as a deliberate mosaic
 *     with the paper showing through the grid, not a low-res JPEG.
 *   - fine (2.5..7px): a single drawImage with image smoothing off. Far
 *     fewer operations, and at that size the gaps would not be visible.
 *   - sharp (< 2.5px): skip the buffer and draw the image at full
 *     resolution. Costs nothing and stays crisp.
 *
 * The crossfade between two images happens *inside* the low-res buffer,
 * not on top of it. That matters: both images land on exactly the same
 * block grid, so during the swap you see single blocks changing colour
 * rather than two ghosted pictures. Drive `mix` to peak while `pix` is at
 * its peak and one face appears to become the other through the mosaic.
 *
 * The parent owns the animation. Call `ref.current.render({ pix, mix })`
 * from a rAF loop; nothing here subscribes to scroll itself.
 */
const PixelCanvas = forwardRef(function PixelCanvas(
  { sources, className = "", cellMax = 30, background = "transparent", label = "" },
  ref
) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ pix: 0, mix: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d");
    const buffer = document.createElement("canvas");
    const bctx = buffer.getContext("2d", { willReadFrequently: true });

    let width = 0;
    let height = 0;
    let dpr = 1;
    let alive = true;

    const layers = sources.map((source) => {
      const image = new Image();
      image.decoding = "async";
      image.src = source.src;
      return {
        image,
        focal: source.focal || [0.5, 0.5],
        ready: false,
      };
    });

    /** Cover-fit: the rect to draw `image` into a w x h box, honouring focal point. */
    const fit = (layer, w, h) => {
      const { naturalWidth: iw, naturalHeight: ih } = layer.image;
      const scale = Math.max(w / iw, h / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      return [(w - dw) * layer.focal[0], (h - dh) * layer.focal[1], dw, dh];
    };

    const paintLayer = (target, layer, w, h, alpha) => {
      // `layer` is undefined when only one source was given: a single
      // image still runs the two-layer blend path with the second at
      // zero alpha.
      if (!layer || !layer.ready || alpha <= 0.002) return;
      const [x, y, dw, dh] = fit(layer, w, h);
      target.globalAlpha = clamp(alpha);
      target.drawImage(layer.image, x, y, dw, dh);
      target.globalAlpha = 1;
    };

    function draw() {
      if (!alive || !width || !height) return;
      const { pix, mix } = stateRef.current;
      const [a, b] = layers;
      const fade = b ? clamp(mix) : 0;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, width, height);
      if (background !== "transparent") {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, width, height);
      }

      // Block size in device pixels. eased so the mosaic opens up fast
      // and resolves slowly, which is the half that reads as "focusing".
      const cell = (1 + easeIO(clamp(pix)) * (cellMax - 1)) * dpr;

      if (cell < 2.5 * dpr) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        paintLayer(ctx, a, width, height, 1 - fade);
        paintLayer(ctx, b, width, height, fade);
        return;
      }

      const cols = Math.max(2, Math.round(width / cell));
      const rows = Math.max(2, Math.round(height / cell));
      if (buffer.width !== cols || buffer.height !== rows) {
        buffer.width = cols;
        buffer.height = rows;
      }

      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.clearRect(0, 0, cols, rows);
      bctx.imageSmoothingEnabled = true;
      bctx.imageSmoothingQuality = "high";
      // Both images resampled onto the same grid, blended as pixels.
      paintLayer(bctx, a, cols, rows, 1 - fade);
      paintLayer(bctx, b, cols, rows, fade);

      const blockW = width / cols;
      const blockH = height / rows;

      if (cell < 7 * dpr) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(buffer, 0, 0, cols, rows, 0, 0, width, height);
        ctx.imageSmoothingEnabled = true;
        return;
      }

      // Chunky: hand-paint the blocks so we can leave a grid gap.
      const gap = clamp((cell / dpr - 6) / 9) * Math.min(blockW, blockH) * 0.13;
      const data = bctx.getImageData(0, 0, cols, rows).data;
      const w = Math.max(1, blockW - gap);
      const h = Math.max(1, blockH - gap);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = (r * cols + c) * 4;
          const alpha = data[i + 3];
          if (alpha < 6) continue;
          ctx.globalAlpha = alpha / 255;
          ctx.fillStyle = `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`;
          ctx.fillRect(c * blockW, r * blockH, w, h);
        }
      }
      ctx.globalAlpha = 1;
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(rect.width * dpr);
      const h = Math.round(rect.height * dpr);
      if (w === width && h === height) return;
      width = w;
      height = h;
      canvas.width = w;
      canvas.height = h;
      draw();
    }

    layers.forEach((layer) => {
      const done = () => {
        if (!alive) return;
        layer.ready = true;
        canvas.classList.add("is-live");
        draw();
      };
      if (layer.image.complete && layer.image.naturalWidth) done();
      else {
        layer.image.addEventListener("load", done, { once: true });
        layer.image.addEventListener("error", () => {}, { once: true });
      }
    });

    let observer = null;
    if (window.ResizeObserver) {
      observer = new ResizeObserver(resize);
      observer.observe(canvas);
    }
    window.addEventListener("resize", resize);
    resize();

    canvasRef.current.__fx = { draw };

    return () => {
      alive = false;
      observer?.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [sources, cellMax, background]);

  useImperativeHandle(
    ref,
    () => ({
      /** Set the effect state and repaint. Safe to call every frame. */
      render({ pix = 0, mix = 0 } = {}) {
        stateRef.current.pix = pix;
        stateRef.current.mix = mix;
        canvasRef.current?.__fx?.draw();
      },
    }),
    []
  );

  return (
    <canvas
      ref={canvasRef}
      className={`pixel-canvas ${className}`.trim()}
      role="img"
      aria-label={label || sources.map((s) => s.alt).filter(Boolean).join(", then ")}
    />
  );
});

export default PixelCanvas;
