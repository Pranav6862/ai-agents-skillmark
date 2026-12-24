import { useEffect, useRef } from "react";

/*
 * LissajousTrace — an original header figure: a glowing ribbon traced by
 * two sine waves at different frequencies. The ratio between them changes
 * slowly, so the figure keeps reshaping itself. Moving the pointer over it
 * shifts the second frequency. Reduced motion draws one still frame.
 */

const POINTS = 420;
const SIZE = 240;

function readColors(el: HTMLElement) {
  const s = getComputedStyle(el);
  return {
    accent: s.getPropertyValue("--c-accent").trim() || "#d97706",
    text: s.getPropertyValue("--c-text").trim() || "#1c1917",
  };
}

export default function LissajousTrace() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    canvas.style.width = `${SIZE}px`;
    canvas.style.height = `${SIZE}px`;

    let colors = readColors(canvas);
    let raf = 0;
    let frameCount = 0;
    let hover = 0; // 0..1, eased toward the pointer state
    let hoverTarget = 0;
    let pointerX = 0.5;
    const trail: Array<[number, number]> = [];

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointerX = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      hoverTarget = 1;
    };
    const onLeave = () => {
      hoverTarget = 0;
    };
    canvas.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerleave", onLeave);

    const point = (t: number, phase: number): [number, number] => {
      // Second frequency eases between 2 and 5 depending on pointer position.
      const b = 2 + hover * (1 + pointerX * 2);
      const x = Math.sin(3 * t + phase) * 0.86;
      const y = Math.sin(b * t) * 0.86;
      return [x, y];
    };

    const draw = (time: number) => {
      colors = frameCount++ % 30 === 0 ? readColors(canvas) : colors;
      hover += (hoverTarget - hover) * 0.06;

      const phase = time * 0.00025 * Math.PI;
      const t = time * 0.0006;
      trail.push(point(t, phase));
      if (trail.length > POINTS) trail.shift();

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);
      const cx = SIZE / 2;
      const cy = SIZE / 2;
      const scale = SIZE / 2;

      for (let i = 1; i < trail.length; i++) {
        const [x0, y0] = trail[i - 1];
        const [x1, y1] = trail[i];
        const age = i / trail.length; // 0 oldest .. 1 newest
        ctx.globalAlpha = age * age;
        ctx.strokeStyle = age > 0.97 ? colors.accent : colors.text;
        ctx.lineWidth = 0.6 + age * 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx + x0 * scale, cy + y0 * scale);
        ctx.lineTo(cx + x1 * scale, cy + y1 * scale);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    if (reduce) {
      // Build a full figure once, then stop.
      for (let i = 0; i < POINTS; i++) trail.push(point(i * 0.02, 0));
      draw(0);
    } else {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Animated looping line figure"
      className="block cursor-crosshair"
    />
  );
}
