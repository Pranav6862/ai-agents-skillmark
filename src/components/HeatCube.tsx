import { useEffect, useRef } from "react";

/*
 * HeatCube — a halftone cube built from dots. Each dot's size is set by a
 * moving light and a slow ring of ripples across the faces. The pointer
 * leaves heat behind it: dots it passes swell, turn accent-coloured, and
 * cool back to ink over about a second. Reduced motion draws one still frame.
 */

const SIZE = 240;
const GRID = 15; // dots per face edge
const DOT = 1.9; // base dot radius, px at SIZE 240

type P = { x: number; y: number; z: number; nx: number; ny: number; nz: number };

function buildCube(): P[] {
  const pts: P[] = [];
  const faces: Array<[number, number, number, number, number, number]> = [
    // [nx, ny, nz, ux, uy, uz] ; u and v span the face
    [1, 0, 0, 0, 1, 0],
    [-1, 0, 0, 0, 1, 0],
    [0, 1, 0, 1, 0, 0],
    [0, -1, 0, 1, 0, 0],
    [0, 0, 1, 1, 0, 0],
    [0, 0, -1, 1, 0, 0],
  ];
  for (const [nx, ny, nz, ux, uy, uz] of faces) {
    // v = n × u gives the second face axis
    const vx = ny * uz - nz * uy;
    const vy = nz * ux - nx * uz;
    const vz = nx * uy - ny * ux;
    for (let i = 0; i < GRID; i++) {
      for (let j = 0; j < GRID; j++) {
        const a = -1 + (2 * (i + 0.5)) / GRID;
        const b = -1 + (2 * (j + 0.5)) / GRID;
        pts.push({
          x: nx + a * ux + b * vx,
          y: ny + a * uy + b * vy,
          z: nz + a * uz + b * vz,
          nx,
          ny,
          nz,
        });
      }
    }
  }
  return pts;
}

function readColors(el: HTMLElement) {
  const s = getComputedStyle(el);
  return {
    accent: s.getPropertyValue("--c-accent").trim() || "#d97706",
    ink: s.getPropertyValue("--c-text").trim() || "#1c1917",
  };
}

export default function HeatCube() {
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

    const cube = buildCube();
    const heat = new Float32Array(cube.length);
    const L = (() => {
      const v = [-0.5, -0.7, -0.5];
      const m = Math.hypot(v[0], v[1], v[2]);
      return v.map((c) => c / m);
    })();

    let colors = readColors(canvas);
    let frame = 0;
    let raf = 0;
    let yaw = 0.6;
    let pitch = 0.45;
    let pointer: { x: number; y: number } | null = null;
    let tiltX = 0;
    let tiltY = 0;

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
      tiltX = (pointer.x / r.width - 0.5) * 0.6;
      tiltY = (pointer.y / r.height - 0.5) * 0.4;
    };
    const onLeave = () => {
      pointer = null;
      tiltX = 0;
      tiltY = 0;
    };
    canvas.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerleave", onLeave);

    const draw = (t: number, animate: boolean) => {
      if (frame++ % 30 === 0) colors = readColors(canvas);
      if (animate) {
        yaw += 0.006;
        pitch = 0.45 + Math.sin(t * 0.0004) * 0.12;
      }
      const cy1 = Math.cos(yaw + tiltX);
      const sy1 = Math.sin(yaw + tiltX);
      const cx1 = Math.cos(pitch + tiltY);
      const sx1 = Math.sin(pitch + tiltY);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);

      const S = SIZE * 0.3;
      const cx = SIZE / 2;
      const cy = SIZE / 2;
      const projected: Array<{ sx: number; sy: number; z: number; shade: number; i: number }> = [];

      for (let i = 0; i < cube.length; i++) {
        const p = cube[i];
        // rotate around Y, then X
        let x = p.x * cy1 + p.z * sy1;
        let z = -p.x * sy1 + p.z * cy1;
        let y = p.y * cx1 - z * sx1;
        z = p.y * sx1 + z * cx1;
        // normal, same rotation
        let nx = p.nx * cy1 + p.nz * sy1;
        let nz = -p.nx * sy1 + p.nz * cy1;
        const ny = p.ny * cx1 - nz * sx1;
        nz = p.ny * sx1 + nz * cx1;
        if (nz > 0) continue; // back-facing: hidden

        const depth = 3.2 / (z + 3.2);
        const sx = cx + x * S * depth;
        const sy = cy + y * S * depth;

        const lit = Math.max(0, -(nx * L[0] + ny * L[1] + nz * L[2]));
        const ring = Math.hypot(x, y);
        const ripple = 0.5 + 0.5 * Math.sin(ring * 9 - t * 0.002);
        const shade = Math.min(1, 0.15 + lit * 0.7 + ripple * 0.25);

        if (pointer) {
          const d = Math.hypot(sx - pointer.x, sy - pointer.y);
          if (d < 26) heat[i] = 1;
        }
        heat[i] *= 0.93;

        projected.push({ sx, sy, z, shade, i });
      }

      // back to front
      projected.sort((a, b) => b.z - a.z);

      for (const q of projected) {
        const h = heat[q.i];
        const r = DOT * depthRadius(q.z) * (0.25 + q.shade * 0.85) * (1 + h * 0.9);
        ctx.fillStyle = h > 0.4 ? colors.accent : colors.ink;
        ctx.globalAlpha = 0.25 + q.shade * 0.6 + h * 0.15;
        ctx.beginPath();
        ctx.arc(q.sx, q.sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    function depthRadius(z: number) {
      return (SIZE / 240) * (3.2 / (z + 3.2)) * 1.1;
    }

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
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Rotating halftone cube that warms under the pointer"
      className="block cursor-crosshair"
    />
  );
}
