"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase,
  Check,
  FileText,
  Github,
  Linkedin,
  Mail,
  Moon,
  Phone,
  Sun,
} from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { useTheme } from "./ThemeProvider";
import { WAVE_FRAGMENT_SHADER, WAVE_VERTEX_SHADER } from "./headerWaveShader";

const CYCLING_ROLES = [
  "AI Engineer",
  "Agentic AI",
  "Voice AI · LiveKit",
  "RAG & Chatbots",
  "GenAI & Automation",
];

// Exact props saadb.me passes to its three.js header wave, so the shader produces
// the same flowing red halftone field: [254, 46, 0] wave colour, 4.3 colour steps,
// 2px Bayer cells, amplitude .44, frequency 2.3, speed .03.
const WAVE_CONFIG = {
  waveColor: [0.996078431372549, 0.1803921568627451, 0.0] as [number, number, number],
  waveAmplitude: 0.44,
  waveFrequency: 2.3,
  waveSpeed: 0.03,
  colorNum: 4.3,
  pixelSize: 2,
  mouseRadius: 0,
} as const;

// Still frame used for `prefers-reduced-motion` (sampled mid-flow).
const STILL_FRAME_TIME = 7.5;

interface DitherHeaderProps {
  onCopyEmail: () => void;
  copied: boolean;
}

export function DitherHeader({ onCopyEmail, copied }: DitherHeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [roleIndex, setRoleIndex] = useState(0);
  const [waveFailed, setWaveFailed] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Cycle role pill gently
  useEffect(() => {
    const id = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % CYCLING_ROLES.length);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  // Follow reduced-motion preference live (intro animation + shader loop).
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // WebGL2 header: animated red dithered wave, ported from saadb.me.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      setWaveFailed(true);
      return;
    }

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, WAVE_VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, WAVE_FRAGMENT_SHADER);
    const program = vs && fs ? gl.createProgram() : null;
    if (program && vs && fs) {
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
    }
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    if (!program || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
      if (program) gl.deleteProgram(program);
      setWaveFailed(true);
      return;
    }
    gl.useProgram(program);

    const uResolution = gl.getUniformLocation(program, "resolution");
    const uTime = gl.getUniformLocation(program, "time");
    const uWaveSpeed = gl.getUniformLocation(program, "waveSpeed");
    const uWaveFrequency = gl.getUniformLocation(program, "waveFrequency");
    const uWaveAmplitude = gl.getUniformLocation(program, "waveAmplitude");
    const uWaveColor = gl.getUniformLocation(program, "waveColor");
    const uMousePos = gl.getUniformLocation(program, "mousePos");
    const uEnableMouse = gl.getUniformLocation(program, "enableMouseInteraction");
    const uMouseRadius = gl.getUniformLocation(program, "mouseRadius");
    const uColorNum = gl.getUniformLocation(program, "colorNum");
    const uPixelSize = gl.getUniformLocation(program, "pixelSize");
    const uDisableEdgeFade = gl.getUniformLocation(program, "disableEdgeFade");
    const uLightMode = gl.getUniformLocation(program, "lightMode");

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    gl.uniform3f(
      uWaveColor,
      WAVE_CONFIG.waveColor[0],
      WAVE_CONFIG.waveColor[1],
      WAVE_CONFIG.waveColor[2]
    );
    gl.uniform1f(uWaveSpeed, WAVE_CONFIG.waveSpeed);
    gl.uniform1f(uWaveFrequency, WAVE_CONFIG.waveFrequency);
    gl.uniform1f(uWaveAmplitude, WAVE_CONFIG.waveAmplitude);
    gl.uniform1f(uColorNum, WAVE_CONFIG.colorNum);
    gl.uniform1f(uMouseRadius, WAVE_CONFIG.mouseRadius);
    gl.uniform1i(uEnableMouse, 1);
    gl.uniform1i(uDisableEdgeFade, 0);
    gl.uniform1f(uLightMode, theme === "light" ? 1 : 0);
    gl.uniform2f(uMousePos, 0, 0);

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    // Matches three.js NormalBlending on a transparent premultiplied canvas.
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    const draw = (seconds: number) => {
      gl.uniform1f(uTime, seconds);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    let dpr = 1;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uResolution, w, h);
      // 2 CSS px Bayer cells, identical to saadb.me's pixelSize: 2 at dpr 1.
      gl.uniform1f(uPixelSize, WAVE_CONFIG.pixelSize * dpr);
      if (prefersReducedMotion) draw(STILL_FRAME_TIME);
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      gl.uniform2f(
        uMousePos,
        (event.clientX - rect.left) * dpr,
        (event.clientY - rect.top) * dpr
      );
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    let rafId = 0;
    let running = false;
    let intersectionObserver: IntersectionObserver | null = null;
    let start = 0;

    const loop = () => {
      draw((performance.now() - start) / 1000);
      rafId = requestAnimationFrame(loop);
    };

    if (!prefersReducedMotion) {
      start = performance.now();
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries[0]?.isIntersecting ?? true;
          if (visible && !running) {
            running = true;
            rafId = requestAnimationFrame(loop);
          } else if (!visible && running) {
            running = false;
            cancelAnimationFrame(rafId);
          }
        },
        { threshold: 0 }
      );
      intersectionObserver.observe(canvas);
      running = true;
      rafId = requestAnimationFrame(loop);
    }

    const onContextLost = (event: Event) => event.preventDefault();
    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteBuffer(posBuffer);
      gl.deleteProgram(program);
    };
  }, [prefersReducedMotion, theme]);

  return (
    <div className="relative w-full">
      {/* saadb.me-style header: a WebGL red dithered wave filling the top 40vh,
          fading into the page background between 10vh and 40vh. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[40vh]"
        style={
          prefersReducedMotion
            ? undefined
            : { animation: "dither-header-in 1.5s cubic-bezier(0.22, 1, 0.36, 1) 0.1s both" }
        }
      >
        <div className="relative h-full w-full" style={{ background: "var(--bg)" }}>
          <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
          {waveFailed && (
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(120% 90% at 55% 12%, rgba(254, 46, 0, 0.42) 0%, rgba(254, 46, 0, 0.16) 34%, transparent 66%)",
              }}
            />
          )}
        </div>
      </div>

      {/* Gradient that melts the wave into the page (same placement as saadb.me). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[10vh] z-10 h-[30vh]"
        style={{
          background:
            "linear-gradient(to top, var(--bg) 0%, color-mix(in srgb, var(--bg) 80%, transparent) 50%, transparent 100%)",
        }}
      />

      {/* Subtle corner theme toggle so the top stays completely clean & headerless. */}
      <div className="absolute right-4 top-4 z-30 sm:right-6 sm:top-5">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === "dark" ? "Switch to light paper theme" : "Switch to dark blueprint theme"
          }
          className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--bg)]/55 text-[var(--ink-secondary)] backdrop-blur-md transition-colors hover:text-[var(--ink)] cursor-pointer"
        >
          {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Centered Identity Block + Inline Utility Strip sitting over the fade */}
      <div className="relative z-20 mx-auto max-w-4xl px-5 pt-[20vh] sm:px-8">
        {/* Identity Row */}
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <h1 className="font-serif-display text-[32px] font-normal leading-none tracking-[-0.01em] text-[var(--ink)] sm:text-[38px]">
            {PROFILE.name}
          </h1>
          <span className="font-mono-tabular text-[11px] tracking-[0.04em] text-[var(--ink-muted)]">
            /shub·ham · kush·wa·ha/
          </span>
        </div>

        {/* Cycling Role Badge Pill */}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <div className="relative inline-flex h-5 min-w-[140px] items-center overflow-hidden rounded bg-[var(--ink)]/[0.06] px-2 font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
            <AnimatePresence initial={false}>
              <motion.span
                key={CYCLING_ROLES[roleIndex]}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="absolute left-2 whitespace-nowrap"
              >
                {CYCLING_ROLES[roleIndex]}
              </motion.span>
            </AnimatePresence>
          </div>
          {PROFILE.availability && (
            <>
              <span className="h-1 w-1 rounded-full bg-[var(--accent)]" />
              <span className="font-mono-tabular text-[11px] text-[var(--accent)]">
                {PROFILE.availability}
              </span>
            </>
          )}
        </div>

        {/* Thesis Copy */}
        <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[var(--ink)] sm:text-base">
          {PROFILE.headline}
        </p>
        <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)]">
          {PROFILE.subheadline}
        </p>

        {/* Inline utility / navigation strip */}
        <div className="mt-6 flex items-center overflow-hidden rounded-lg border border-[var(--line)]/70 bg-[var(--ink)]/[0.03] px-2 py-1.5">
          {/* Left social icons */}
          <div className="flex items-center gap-0.5">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="flex h-6 w-6 items-center justify-center rounded-[6px] text-[var(--ink-muted)] transition-colors duration-200 hover:bg-[var(--ink)]/[0.06] hover:text-[var(--ink)]"
            >
              <Github className="h-3.5 w-3.5" strokeWidth={1.6} />
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="flex h-6 w-6 items-center justify-center rounded-[6px] text-[var(--ink-muted)] transition-colors duration-200 hover:bg-[var(--ink)]/[0.06] hover:text-[var(--ink)]"
            >
              <Linkedin className="h-3.5 w-3.5" strokeWidth={1.6} />
            </a>
            <a
              href={`tel:${PROFILE.phone.replace(/\s+/g, "")}`}
              aria-label="Phone"
              title={PROFILE.phone}
              className="flex h-6 w-6 items-center justify-center rounded-[6px] text-[var(--ink-muted)] transition-colors duration-200 hover:bg-[var(--ink)]/[0.06] hover:text-[var(--ink)]"
            >
              <Phone className="h-3.5 w-3.5" strokeWidth={1.6} />
            </a>
          </div>

          <div className="flex-1" />

          {/* Right icon + label actions */}
          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={onCopyEmail}
              className="flex items-center gap-1.5 rounded-[6px] px-1.5 py-1 text-[11px] text-[var(--ink-muted)] transition-all duration-200 hover:bg-[var(--ink)]/[0.06] hover:text-[var(--ink)] active:scale-[0.96] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-[var(--accent)]" strokeWidth={1.8} />
                  <span className="text-[var(--accent)]">Copied</span>
                </>
              ) : (
                <>
                  <Mail className="h-3 w-3" strokeWidth={1.6} />
                  <span>Email</span>
                </>
              )}
            </button>

            <a
              href="#projects"
              className="flex items-center gap-1.5 rounded-[6px] px-1.5 py-1 text-[11px] text-[var(--ink-muted)] transition-all duration-200 hover:bg-[var(--ink)]/[0.06] hover:text-[var(--ink)] active:scale-[0.96]"
            >
              <FileText className="h-3 w-3" strokeWidth={1.6} />
              <span>Projects</span>
            </a>

            <a
              href="#experience"
              className="flex items-center gap-1.5 rounded-[6px] px-1.5 py-1 text-[11px] text-[var(--ink-muted)] transition-all duration-200 hover:bg-[var(--ink)]/[0.06] hover:text-[var(--ink)] active:scale-[0.96]"
            >
              <Briefcase className="h-3 w-3" strokeWidth={1.6} />
              <span>Experience</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
