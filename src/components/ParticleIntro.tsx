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
const CONVERGE_MS = 3500; // particle convergence time
const SETTLE_MS = 0; // control appears immediately when convergence completes
const BUTTON_AT = 0.5; // show the button at 50% through the convergence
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
    const push = 2 + Math.random() * 5;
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

function ParticleField({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const { camera } = useThree();
  const geo = useMemo(() => {
    const count = Math.min(4200, window.innerWidth < 768 ? 2200 : 4200);
    return makeGeometry(count);
  }, []);

  const groupRef = useRef<THREE.Group>(null);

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

        const count = Math.min(4200, window.innerWidth < 768 ? 2200 : 4200);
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
    if (e < 0.98) {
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
    }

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
  });

  return (
    <group ref={groupRef}>
      <points geometry={geo}>
        <pointsMaterial
          size={0.018}
          sizeAttenuation
          vertexColors
          transparent
          opacity={0.85}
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
  const progressRef = useRef(0);
  const buttonWrapRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const titleGlowRef = useRef<HTMLDivElement>(null);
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

        // Title: emerges FROM the particle convergence. Starts invisible,
        // then resolves as particles converge toward it. The blur clears
        // and the glow intensifies in sync, so the logo feels like it's
        // being formed by the converging particles, not fading in separately.
        if (titleRef.current) {
          // Logo appears from 15% onward, fully resolved by 65%
          const logoT = Math.max(0, Math.min(1, (e - 0.15) / 0.5));
          const logoE = 1 - Math.pow(1 - logoT, 3);
          const blur = 16 * (1 - logoE);
          const op = logoE;
          titleRef.current.style.filter = `blur(${blur}px)`;
          titleRef.current.style.opacity = String(op);
          titleRef.current.style.transform = `translateY(${(1 - logoE) * 14}px)`;
        }
        // Glow: builds behind the title as particles converge
        if (titleGlowRef.current) {
          const glowT = Math.max(0, Math.min(1, (e - 0.1) / 0.6));
          const glowOp = Math.min(0.5, glowT * 0.5);
          titleGlowRef.current.style.opacity = String(glowOp);
          titleGlowRef.current.style.transform = `scale(${1 + glowT * 0.3})`;
        }
        // Subtitle: appears after the logo is mostly resolved
        if (subRef.current) {
          const subT = Math.max(0, (e - 0.55) * 2.5);
          const subE = 1 - Math.pow(1 - Math.min(1, subT), 2);
          subRef.current.style.opacity = String(subE);
          subRef.current.style.transform = `translateY(${(1 - subE) * 12}px)`;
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
    // Remove the static SSR overlay immediately — either the canvas version
    // is mounting (intro playing) or the intro is gated off (in-site nav)
    // and the overlay should never have shown.
    const staticOverlay = document.getElementById("intro-static-overlay");
    if (staticOverlay) staticOverlay.remove();

    if (gated) return; // not shown this entry — nothing else to do

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.clearTimeout(hardTimerRef.current);
      window.clearTimeout(fadeTimerRef.current);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [gated, start, finish]);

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
          gl={{ alpha: true, antialias: true, premultipliedAlpha: false }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
          }}
        >
          <ParticleField progressRef={progressRef} />
        </Canvas>
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 45%, rgba(232,160,78,0.12) 0%, rgba(245,232,212,0.03) 30%, #0c0a08 65%)",
          }}
        />
      )}

      {/* Brand reveal — logo emerges from the particle convergence,
          not before it. A warm radial glow behind the title intensifies
          as particles converge, making the logo feel like it ignites
          from the particle field rather than fading in separately. */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <div
          ref={titleGlowRef}
          className="pointer-events-none absolute"
          style={{
            width: "min(70vw, 560px)",
            height: "min(20vw, 160px)",
            background: "radial-gradient(50% 50% at 50% 50%, rgba(232, 160, 78, 0) 0%, rgba(232, 160, 78, 0) 100%)",
            opacity: 0,
            filter: "blur(40px)",
          }}
        />
        <div
          ref={titleRef}
          className="display text-[15vw] leading-none sm:text-[10vw] md:text-[7.5vw]"
          style={{
            color: "#f5e8d4",
            opacity: 0,
            filter: "blur(16px)",
            textShadow: "0 0 24px rgba(232, 160, 78, 0.35)",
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
