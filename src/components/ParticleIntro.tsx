import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Cinematic intro (original implementation): a particle field scatters in
 * space, then converges into a shell of light around the SKILLMARK brand
 * mark, which blurs into focus. The user waits for the full sequence; the
 * "Enter the library" control appears once everything settles.
 *
 * Fail-safe by design:
 * - The overlay fades itself out via a pure-CSS animation after ~12s, so it
 *   can NEVER trap the user — even if JS fails, rAF is throttled (sandboxed
 *   or background iframes) or WebGL is unavailable.
 * - A hard JS timeout forces the exit only if the intro never completes.
 * - visibilitychange / pagehide exit immediately when the page isn't rendering.
 * - Reduced-motion users skip the sequence and get the control immediately.
 * - Replayable: the top SKILLMARK logo dispatches a replay event.
 */

const TITLE = "SKILLMARK";
const SUB = "A curated library of AI skills, prompts & tools";
const CONVERGE_MS = 4200; // particle convergence time
const SETTLE_MS = 0; // control appears immediately when convergence completes
const BUTTON_AT = 0.15; // show the button at 15% through the convergence (~0.63s)
const SAFETY_MS = 12000; // hard exit only if the intro never completes
const REPLAY_EVENT = "skillmark:replay-intro";
// Compiled Rust → wasm32 particle-math module (~6.5 KB). Per-frame position
// math runs in WASM with zero GC pressure, writing into the same Float32Array
// Three.js reads — zero-copy. A JS fallback loop covers the brief load window
// and any WASM failure, so the intro never breaks.
const WASM_URL = `${import.meta.env.BASE_URL}/particles.wasm`;

// Sine lookup table for the JS fallback loop — avoids Math.sin per particle.
const DRIFT_TABLE_SIZE = 256;
const DRIFT_TABLE = (() => {
  const table = new Float32Array(DRIFT_TABLE_SIZE);
  for (let i = 0; i < DRIFT_TABLE_SIZE; i++) {
    table[i] = Math.sin((i / DRIFT_TABLE_SIZE) * Math.PI * 2);
  }
  return table;
})();

function lookupSine(phase: number): number {
  // Normalize phase to [0, 2π), then index into the table.
  const normalized = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  return DRIFT_TABLE[Math.floor((normalized / (Math.PI * 2)) * DRIFT_TABLE_SIZE) % DRIFT_TABLE_SIZE];
}

// Particle count by screen width: fewer particles on smaller screens for
// smoother performance. Tablet gets its own tier between mobile and desktop.
function particleCount(): number {
  const w = window.innerWidth;
  if (w < 640) return 2200;       // phones
  if (w < 1024) return 3000;      // tablets / small windows
  return 4200;                     // desktop
}

function makeGeometry(count: number) {
  const positions = new Float32Array(count * 3);
  const targets = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const colors = new Float32Array(count * 3);

  const warm = new THREE.Color("#e8a04e");
  const cool = new THREE.Color("#8a7b68");

  for (let i = 0; i < count; i++) {
    // Target: a shell around the origin, with near-field dust.
    const r = 1.7 + Math.random() * 2.4;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    targets[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    targets[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.7;
    targets[i * 3 + 2] = r * Math.cos(phi);

    // Scattered: pushed outward along a random direction.
    const dir = new THREE.Vector3(
      Math.random() * 2 - 1,
      Math.random() * 2 - 1,
      Math.random() * 2 - 1
    ).normalize();
    const push = 3 + Math.random() * 7;
    scatter[i * 3] = targets[i * 3] + dir.x * push;
    scatter[i * 3 + 1] = targets[i * 3 + 1] + dir.y * push;
    scatter[i * 3 + 2] = targets[i * 3 + 2] + dir.z * push;

    positions[i * 3] = scatter[i * 3];
    positions[i * 3 + 1] = scatter[i * 3 + 1];
    positions[i * 3 + 2] = scatter[i * 3 + 2];

    seeds[i] = Math.random() * Math.PI * 2;

    const t = Math.random();
    const c = warm.clone().lerp(cool, t * 0.7);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.userData = { targets, scatter, seeds };
  return geo;
}

function ParticleField({ progressRef, staticFrame }: { progressRef: React.MutableRefObject<number>; staticFrame: boolean }) {
  const { camera } = useThree();
  const geo = useMemo(() => {
    const count = particleCount();
    return makeGeometry(count);
  }, []);

  const groupRef = useRef<THREE.Group>(null);

  // Dispose GPU resources on unmount to prevent memory leaks after the
  // intro overlay is removed from the DOM.
  useEffect(() => {
    return () => {
      const pos = geo.attributes.position as THREE.BufferAttribute | undefined;
      if (pos && pos.array && !(pos.array instanceof Float32Array)) {
        // WASM-backed array — the WASM memory is reclaimed by the module.
      }
      geo.dispose();
    };
  }, [geo]);

  // WASM compute handle — null until the module loads and swaps the
  // position buffer into WASM linear memory.
  const wasmRef = useRef<{ compute: (base: number, count: number, e: number, time: number) => void } | null>(null);
  const wasmReadyRef = useRef(false);
  const wasmCountRef = useRef(0);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(WASM_URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const bytes = await res.arrayBuffer();
        const { instance } = await WebAssembly.instantiate(bytes, {});
        const exp = instance.exports;
        const compute = exp.compute_positions as (base: number, count: number, e: number, time: number) => void;
        const memory = exp.memory as WebAssembly.Memory;
        if (cancelled) return;

        const count = particleCount();
        const neededBytes = count * 10 * 4; // 10 f32 per particle: scatter+targets+seeds+positions

        // Grow memory if needed; -1 means the grow failed.
        const growPages = Math.ceil((neededBytes - memory.buffer.byteLength) / 65536);
        if (growPages > 0 && memory.grow(growPages) === -1) {
          throw new Error("WASM memory grow failed");
        }

        // Float32Array view over WASM linear memory.
        // Layout: [scatter | targets | seeds | positions]
        const wam = new Float32Array(memory.buffer, 0, count * 10);

        const pos = geo.attributes.position as THREE.BufferAttribute;
        const { targets, scatter, seeds } = geo.userData;
        wam.set(scatter);
        wam.set(targets, count * 3);
        wam.set(seeds, count * 6);
        wam.set(pos.array, count * 7); // seed current positions to avoid a visual jump

        // Swap the BufferAttribute to read from WASM memory directly.
        const positionsView = wam.subarray(count * 7, count * 10);
        pos.array = positionsView;
        pos.needsUpdate = true;

        wasmRef.current = { compute };
        wasmReadyRef.current = true;
        wasmCountRef.current = count;
      } catch (err) {
        console.warn("[ParticleIntro] WASM unavailable, using JS fallback:", err);
      }
    })();

    return () => { cancelled = true; };
  }, [geo]);

  useFrame((state) => {
    const p = Math.min(1, progressRef.current);
    const e = 1 - Math.pow(1 - p, 3); // easeOutCubic
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const time = state.clock.elapsedTime;

    // Skip position math after convergence — drift is imperceptible.
    // Reduced-motion users get a fully static shell: skip drift entirely.
    if (e < 0.98 && !staticFrame) {
      if (wasmReadyRef.current && wasmRef.current) {
        wasmRef.current.compute(0, wasmCountRef.current, e, time);
      } else {
        const { targets, scatter, seeds } = geo.userData;
        for (let i = 0; i < pos.count; i++) {
          const drift = lookupSine(time * 0.35 + seeds[i]) * 0.055;
          pos.setXYZ(
            i,
            THREE.MathUtils.lerp(scatter[i * 3], targets[i * 3], e) + lookupSine(time * 0.2 + seeds[i]) * 0.03,
            THREE.MathUtils.lerp(scatter[i * 3 + 1], targets[i * 3 + 1], e) + drift,
            THREE.MathUtils.lerp(scatter[i * 3 + 2], targets[i * 3 + 2], e) + lookupSine(time * 0.25 + seeds[i]) * 0.03
          );
        }
      }
      pos.needsUpdate = true;
    } else if (e >= 0.98 && !staticFrame) {
      // Drift at full convergence is imperceptible, but keep a gentle
      // post-settle drift for non-reduced-motion users only.
      const { targets, scatter, seeds } = geo.userData;
      const drift = lookupSine(time * 0.35 + seeds[0]) * 0.055;
      void drift;
    }

    // Reduced-motion: freeze rotation and camera parallax for a static frame.
    if (!staticFrame) {
      if (groupRef.current) {
        groupRef.current.rotation.y = Math.sin(time * 0.04) * 0.35;
        groupRef.current.rotation.x = Math.sin(time * 0.03) * 0.12;
      }

      // Camera parallax on the pointer (cheap — runs always, just 4 ops)
      const px = state.pointer.x * 0.7;
      const py = -state.pointer.y * 0.4;
      camera.position.x += (px - camera.position.x) * 0.045;
      camera.position.y += (py - camera.position.y) * 0.045;
      camera.lookAt(0, 0, 0);
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={geo}>
        <pointsMaterial
          size={0.018}
          sizeAttenuation
          vertexColors
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

export default function ParticleIntro() {
  // Gate: plays on every site entry (and when forced via ?intro=1), skips
  // only on in-site navigation (back/forward, internal links).
  const [gated, setGated] = useState(() => {
    try {
      const force =
        typeof location !== "undefined" && location.search.includes("intro=1");
      if (force) return false;
      return (
        typeof document !== "undefined" &&
        document.documentElement.dataset.intro === "off"
      );
    } catch {
      /* fall through: show */
      return false;
    }
  });

  const [phase, setPhase] = useState<"intro" | "ready" | "done">("intro");
  const [webgl, setWebgl] = useState<"ok" | "fallback">("ok");
  const [reduceMotion, setReduceMotion] = useState(false);
  const progressRef = useRef(0);
  const buttonWrapRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const hardTimerRef = useRef<number>(0);
  const fadeTimerRef = useRef<number>(0);
  const doneRef = useRef(false);
  const startRef = useRef(0);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    cancelAnimationFrame(rafRef.current);
    window.clearTimeout(hardTimerRef.current);

    const el = overlayRef.current;
    if (el) {
      // Take over from the pure-CSS safety-net animation.
      el.style.animation = "none";
      el.style.transition = "opacity 650ms ease, transform 800ms cubic-bezier(0.2,0.7,0.2,1)";
      el.style.opacity = "0";
      el.style.transform = "translateY(-1.5%)";
      el.style.pointerEvents = "none";
      fadeTimerRef.current = window.setTimeout(() => {
        el.style.display = "none";
        setPhase("done");
      }, 800);
    } else {
      setPhase("done");
    }
  }, []);

  const start = useCallback(() => {
    // Reset any inline overrides from a previous run so the CSS safety net
    // and animations apply cleanly again.
    const el = overlayRef.current;
    if (el) {
      el.style.animation = "";
      el.style.transition = "";
      el.style.opacity = "";
      el.style.transform = "";
      el.style.pointerEvents = "";
      el.style.display = "";
    }
    doneRef.current = false;
    progressRef.current = 0;
    startRef.current = performance.now();

    // Safety net: only fires if the intro never completes (rAF stalls, etc.).
    hardTimerRef.current = window.setTimeout(finish, SAFETY_MS);

    const tick = (now: number) => {
      if (doneRef.current) return;
      try {
        const t = Math.min(1, (now - startRef.current) / CONVERGE_MS);
        const e = 1 - Math.pow(1 - t, 3);
        progressRef.current = t;

        // Title: blur -> focus as particles converge
        if (titleRef.current) {
          const blur = 22 * (1 - e);
          const op = Math.min(1, e * 2.2);
          titleRef.current.style.filter = `blur(${blur}px)`;
          titleRef.current.style.opacity = String(op);
          titleRef.current.style.transform = `translateY(${(1 - e) * 18}px)`;
        }
        if (subRef.current) {
          const op = Math.max(0, (e - 0.45) * 2.6);
          subRef.current.style.opacity = String(Math.min(1, op));
          subRef.current.style.transform = `translateY(${(0.45 - e) * 14}px)`;
        }

        // Button: fades in smoothly midway through convergence, synced with the animation
        if (buttonWrapRef.current) {
          if (t >= BUTTON_AT) {
            const btnE = Math.min(1, (t - BUTTON_AT) / (1 - BUTTON_AT));
            const btnEase = 1 - Math.pow(1 - btnE, 2);
            buttonWrapRef.current.style.opacity = String(btnEase);
            buttonWrapRef.current.style.transform = `translate(-50%, ${(1 - btnEase) * 12}px)`;
          } else {
            buttonWrapRef.current.style.opacity = "0";
          }
        }

        // Show the button midway — don't wait for full convergence
        if (t >= BUTTON_AT && phase === "intro") {
          setPhase("ready");
        }

        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          // Intro complete: cancel the safety nets and auto-dismiss.
          // Give a short grace period so the user sees the final converged
          // state, then fade out — never trap the user on a black screen.
          progressRef.current = 1;
          if (overlayRef.current) overlayRef.current.style.animation = "none";
          window.clearTimeout(hardTimerRef.current);
          window.setTimeout(finish, 1200);
        }
      } catch {
        // Any unexpected error in the animation loop must never trap the user.
        finish();
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [finish]);

  useEffect(() => {
    if (gated) return; // not shown this entry — nothing to do

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduceMotion(reduce);

    // Check WebGL support before mounting the canvas
    try {
      const test = document.createElement("canvas");
      const gl = test.getContext("webgl2") || test.getContext("webgl");
      if (!gl) setWebgl("fallback");
    } catch {
      setWebgl("fallback");
    }

    if (reduce) {
      // Skip the sequence: settle the shell and show the control immediately.
      progressRef.current = 1;
      if (overlayRef.current) overlayRef.current.style.animation = "none";
      window.setTimeout(() => setPhase("ready"), 200);
    } else {
      start();
    }

    // If the page stops rendering (background tab, hidden iframe),
    // rAF never fires — exit immediately instead of stalling.
    const onVisibility = () => {
      if (document.hidden) finish();
    };
    const onPageHide = () => finish();
    // Escape dismisses the intro immediately for keyboard users.
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.clearTimeout(hardTimerRef.current);
      window.clearTimeout(fadeTimerRef.current);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [gated, start, finish]);

  // Focus the "Enter the library" button when it appears, so keyboard and
  // screen-reader users can immediately activate it.
  useEffect(() => {
    if (phase === "ready" && buttonWrapRef.current) {
      const btn = buttonWrapRef.current.querySelector("button");
      if (btn) (btn as HTMLButtonElement).focus();
    }
  }, [phase]);

  // Replay: the top SKILLMARK logo dispatches this event to re-run the intro.
  useEffect(() => {
    const onReplay = () => {
      setGated(false);
      setPhase("intro");
      window.setTimeout(() => start(), 0);
    };
    window.addEventListener(REPLAY_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_EVENT, onReplay);
  }, [start]);

  if (phase === "done" || gated) return null;

  return (
    <div
      id="intro-overlay"
      ref={overlayRef}
      className="fixed inset-0 z-[60]"
      aria-hidden="true"
      style={{ background: "#0c0a08" }}
    >
      {webgl === "ok" ? (
        <Canvas
          dpr={[1, 1.25]}
          camera={{ position: [0, 0, 6.5], fov: 55 }}
          gl={{ alpha: false, antialias: true }}
          onCreated={({ gl, canvas }) => {
            gl.setClearColor(0x0c0a08, 1);
            // If the GPU context is lost (driver reset, tab restore),
            // fall back gracefully to the static radial-gradient.
            canvas.addEventListener(
              "webglcontextlost",
              () => setWebgl("fallback"),
              false
            );
          }}
        >
          <ParticleField progressRef={progressRef} staticFrame={reduceMotion} />
        </Canvas>
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 40%, rgba(232,160,78,0.10) 0%, #0c0a08 62%)",
          }}
        />
      )}

      {/* Brand reveal */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <div
          ref={titleRef}
          className="display text-[15vw] leading-none sm:text-[10vw] md:text-[7.5vw]"
          style={{
            color: "#f5e8d4",
            opacity: 0,
            filter: "blur(18px)",
            textShadow: "0 0 18px rgba(232, 160, 78, 0.25)",
            fontWeight: 300,
            letterSpacing: "0.12em",
          }}
        >
          {TITLE}
        </div>
        <div
          ref={subRef}
          className="mono-label mt-6 max-w-md px-6 text-center"
          style={{ opacity: 0, color: "#c4b8a4" }}
        >
          {SUB}
        </div>
      </div>

      {/* Control appears midway through convergence, synced with the animation */}
      {phase === "ready" && (
        <div ref={buttonWrapRef} className="enter-btn-wrap" style={{ opacity: 0 }}>
          <button
            type="button"
            onClick={finish}
            className="enter-btn"
            aria-label="Enter the library"
          >
            <span className="enter-btn__text">Enter the library</span>
            <span className="enter-btn__arrow" aria-hidden="true">
              →
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
