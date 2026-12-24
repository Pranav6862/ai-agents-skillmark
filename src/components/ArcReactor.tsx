import { useEffect, useRef } from "react";

/*
 * ArcReactor — a header figure of concentric rings. The outer ring carries
 * broken arc segments, the middle ring has a sweep of lit ticks, and the inner
 * ring spins faster in the opposite direction around a pulsing accent core.
 * Hovering speeds the rings up, brightens the core, and lights the outer
 * segment nearest the pointer. A press sends a pulse out from the core.
 * Reduced motion draws one still frame.
 */

const SIZE = 240;

function readColors(el: HTMLElement) {
  const s = getComputedStyle(el);
  return {
    accent: s.getPropertyValue("--c-accent").trim() || "#d97706",
    ink: s.getPropertyValue("--c-text").trim() || "#1c1917",
    faint: s.getPropertyValue("--c-faint").trim() || "#78716c",
  };
}

export default function ArcReactor() {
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
    let frame = 0;
    let raf = 0;
    let hover = 0;
    let hoverTarget = 0;
    let angle = 0;
    let last = 0;
    let pointer: { x: number; y: number } | null = null;
    // Press pulses: a ring that expands from the core and fades out.
    const pulses: Array<{ born: number }> = [];

    const onEnter = () => {
      hoverTarget = 1;
    };
    const onLeave = () => {
      hoverTarget = 0;
      pointer = null;
    };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer = { x: ((e.clientX - r.left) / r.width) * SIZE, y: ((e.clientY - r.top) / r.height) * SIZE };
    };
    const onDown = () => {
      pulses.push({ born: performance.now() });
    };
    canvas.addEventListener("pointerenter", onEnter);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerdown", onDown);

    const arc = (r: number, a0: number, a1: number) => {
      ctx.beginPath();
      ctx.arc(SIZE / 2, SIZE / 2, r, a0, a1);
      ctx.stroke();
    };

    const draw = (now: number, animate: boolean) => {
      if (frame++ % 30 === 0) colors = readColors(canvas);
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      hover += (hoverTarget - hover) * 0.05;
      const speed = animate ? 1 + hover * 2.5 : 0;
      angle += (dt / 1000) * 0.35 * speed;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);
      const cx = SIZE / 2;
      const cy = SIZE / 2;
      const R = SIZE * 0.44;
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.0025);

      // Outer ring: broken arc segments that turn clockwise. The segment
      // nearest the pointer lights up in the accent colour.
      ctx.lineCap = "round";
      const segments = [
        [0.0, 1.1],
        [1.6, 2.3],
        [2.9, 4.1],
        [4.6, 5.0],
        [5.3, 6.1],
      ];
      const pointerAngle = pointer ? Math.atan2(pointer.y - cy, pointer.x - cx) : null;
      segments.forEach(([a0, a1]) => {
        const mid = (a0 + a1) / 2 + angle;
        let lit = 0;
        if (pointerAngle !== null) {
          const diff = Math.abs(Math.atan2(Math.sin(pointerAngle - mid), Math.cos(pointerAngle - mid)));
          lit = Math.max(0, 1 - diff / 0.7);
        }
        ctx.strokeStyle = lit > 0.3 ? colors.accent : colors.ink;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 2.2 + lit * 1.2;
        arc(R, a0 + angle, a1 + angle);
      });

      // Middle ring: ticks, with a sweep of lit ticks that counter-rotates
      ctx.globalAlpha = 1;
      const ticks = 60;
      const sweep = -angle * 1.6;
      for (let i = 0; i < ticks; i++) {
        const a = (i / ticks) * Math.PI * 2;
        const litness = Math.max(0, Math.cos(a - sweep - 0.6));
        const r0 = R * 0.7;
        const r1 = R * (0.7 + 0.08 + litness * 0.06);
        ctx.strokeStyle = litness > 0.85 ? colors.accent : colors.faint;
        ctx.globalAlpha = 0.4 + litness * 0.6;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.stroke();
      }

      // Inner ring: six segments spinning the other way
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = 3;
      for (let k = 0; k < 6; k++) {
        const start = (k / 6) * Math.PI * 2 - angle * 2.2;
        arc(R * 0.5, start, start + Math.PI / 4);
      }

      // Press pulses: rings that travel outward and fade
      const now2 = performance.now();
      for (let i = pulses.length - 1; i >= 0; i--) {
        const age = (now2 - pulses[i].born) / 1000;
        if (age > 1.2) {
          pulses.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = (1 - age / 1.2) * 0.7;
        ctx.strokeStyle = colors.accent;
        ctx.lineWidth = 1.5;
        arc(R * (0.2 + age * 0.9), 0, Math.PI * 2);
      }

      // Core: a glow that breathes, brighter under the pointer
      const coreR = R * (0.14 + pulse * 0.03 + hover * 0.04);
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 2.4);
      grad.addColorStop(0, colors.accent);
      grad.addColorStop(0.4, colors.accent);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 0.35 + hover * 0.3;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = colors.accent;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fill();
    };

    const loop = (now: number) => {
      draw(now, true);
      raf = requestAnimationFrame(loop);
    };

    if (reduce) {
      draw(0, false);
    } else {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerenter", onEnter);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Rotating concentric ring figure with a glowing core"
      className="block"
    />
  );
}
