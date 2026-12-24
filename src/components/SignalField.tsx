import { useEffect, useRef } from "react";

/*
 * SignalField — a small original canvas: a grid of dots whose size follows
 * three slowly drifting wave fields. Dots above a threshold take the accent
 * colour, so the crests read as light moving across the grid.
 * Respects prefers-reduced-motion by drawing one static frame.
 */

const COLS = 26;
const ROWS = 18;

function readColors(el: HTMLElement) {
  const s = getComputedStyle(el);
  const accent = s.getPropertyValue("--c-accent").trim() || "#d97706";
  const text = s.getPropertyValue("--c-faint").trim() || "#78716c";
  return { accent, text };
}

export default function SignalField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let size = 0;
    let dpr = 1;
    let raf = 0;
    let frame = 0;
    let colors = readColors(canvas);

    const resize = () => {
      const w = Math.min(canvas.parentElement?.clientWidth ?? 280, 280);
      dpr = window.devicePixelRatio || 1;
      size = w;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(w * dpr * (ROWS / COLS));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${(w * ROWS) / COLS}px`;
    };

    const draw = (t: number) => {
      if (frame++ % 30 === 0) colors = readColors(canvas);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, (size * ROWS) / COLS);

      const cw = size / COLS;
      const ch = (size * ROWS) / COLS / ROWS;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const v =
            Math.sin(c * 0.42 + t * 0.9) +
            Math.sin(r * 0.6 - t * 0.6) +
            Math.sin((c + r) * 0.23 + t * 0.4);
          const level = (v + 3) / 6; // 0..1
          const radius = cw * (0.08 + level * 0.36);
          const lit = level > 0.72;
          ctx.fillStyle = lit ? colors.accent : colors.text;
          ctx.globalAlpha = lit ? 1 : 0.35 + level * 0.4;
          ctx.beginPath();
          ctx.arc(c * cw + cw / 2, r * ch + ch / 2, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      draw(now / 1000);
      raf = requestAnimationFrame(loop);
    };

    resize();
    if (reduce) {
      draw(0);
    } else {
      raf = requestAnimationFrame(loop);
    }

    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) draw(0);
    });
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Animated dot field decoration"
      className="block"
    />
  );
}
