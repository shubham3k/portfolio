"use client";

import React, { useEffect, useRef, useState } from "react";

const TEXTURE_URL = "/textures/clover.webp";
const TEXTURE_SCALE = 0.56;
const BED_HEIGHT = 64;
const GROW_SECONDS = 1.8;
const MAX_RIPPLES = 4;
const RIPPLE_LIFETIME_MS = 2500;
const POINTER_IDLE_MS = 900;

const VERTEX_SHADER = `
  attribute vec2 aPos;
  void main() {
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

/**
 * Horizontal garden bed that grows out of the bottom edge of the portfolio,
 * spanning the full width of the page behind the cloud footer.
 *
 * - Grass, clover and tiny flowers are cut out of a top-down photograph with a
 *   luminance threshold that gets stricter toward the tips, so leaves and
 *   petals form a ragged, organic silhouette against the sky.
 * - The bed grows up from the bottom once it scrolls into view, sways very
 *   gently, and reacts to the pointer: leaves bend away from the cursor and a
 *   tap/click sends a ring through the foliage.
 * - Rendered with WebGL1; respects prefers-reduced-motion (single grown frame,
 *   no sway, no pointer reaction).
 */
const FRAGMENT_SHADER = `
  precision highp float;

  uniform sampler2D uTex;
  uniform vec2 uTexSize;    // texture size in image px
  uniform vec2 uSize;       // canvas size, css px
  uniform float uDpr;
  uniform float uHeight;    // how far the bed reaches up into the page, css px
  uniform float uScale;     // texture px -> css px scale
  uniform float uTime;
  uniform float uGrow;
  uniform float uSeed;
  uniform vec3 uPointer;    // x, y (css px, y down), and how much it's in the bed (0..1)
  uniform vec3 uRipples[4]; // x, y, and age in seconds (negative when unused)

  float hash21(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float a = 0.5;
    float s = 0.0;
    for (int i = 0; i < 4; i++) {
      s += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return s;
  }

  vec2 mirror(vec2 uv) {
    vec2 m = mod(uv, 2.0);
    return mix(m, 2.0 - m, step(1.0, m));
  }

  void main() {
    // p is CSS px with y pointing down, origin at the canvas top-left.
    vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
    float up = uSize.y - p.y;   // 0 at the bottom, growing upward

    // The pointer pushes leaves away from it and presses a dip where it is.
    vec2 dp = p - uPointer.xy;
    float brush = exp(-dot(dp, dp) / 9800.0) * uPointer.z;
    float brushX = exp(-dp.x * dp.x / 9800.0) * uPointer.z;
    vec2 push = normalize(dp + vec2(0.001)) * brush * 14.0;

    // Ripples from taps/clicks: rings running outward through the foliage.
    float lift = 0.0;
    vec2 shake = vec2(0.0);
    for (int i = 0; i < 4; i++) {
      vec3 r = uRipples[i];
      if (r.z < 0.0) continue;
      float dist = length(p - r.xy);
      float front = dist - r.z * 260.0;
      float ring = exp(-front * front / 900.0) * exp(-r.z * 1.8);
      lift += ring * 16.0;
      shake += vec2(sin(dist * 0.15 - r.z * 18.0), cos(dist * 0.11 - r.z * 14.0)) * ring * 6.0;
    }

    // It grows up from the bottom, each stretch in its own time.
    float g = clamp(uGrow * 1.6 - noise(vec2(p.x * 0.01, 2.0)) * 0.6, 0.0, 1.0);
    g = 1.0 - pow(1.0 - g, 3.0);
    float height = (uHeight * (0.45 + 0.85 * fbm(vec2(p.x * 0.012, 5.0))) + lift)
      * g * (1.0 - 0.3 * brushX);
    float reach = up / max(height, 0.001);

    // Sway the tips: mostly sideways along the bed, a little up and down.
    float tip = clamp(reach, 0.0, 1.0);
    vec2 sway = vec2(
      sin(uTime * 0.9 + p.x * 0.05),
      cos(uTime * 0.7 + p.x * 0.04)
    ) * 0.8 * tip;
    sway += (push + shake) * tip;

    // Turn the photo on its side so its long edge runs along the page width.
    vec2 uv = mirror((p.yx + sway.yx + uSeed * 2.0) / (uTexSize * uScale));
    vec3 tex = texture2D(uTex, uv).rgb;
    float luma = dot(tex, vec3(0.299, 0.587, 0.114));

    // Stricter cutout toward the tips so only bright leaves/petals poke out.
    float th = mix(-0.1, 0.4, smoothstep(0.3, 1.0, reach));
    float a = smoothstep(th, th + 0.07, luma);
    a *= 1.0 - smoothstep(0.95, 1.2, reach);
    if (height < 0.5) a = 0.0;

    // Shade low down where it's thick, a touch of sun at the tips, plus grain.
    vec3 col = tex * mix(0.72, 1.08, smoothstep(0.1, 0.9, reach));
    float grain = hash21(gl_FragCoord.xy + fract(uTime * 7.0) * 113.0) - 0.5;
    col += grain * 0.12;

    gl_FragColor = vec4(clamp(col, 0.0, 1.0) * a, a);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function buildProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();

  if (!vert || !frag || !program) {
    if (vert) gl.deleteShader(vert);
    if (frag) gl.deleteShader(frag);
    if (program) gl.deleteProgram(program);
    return null;
  }

  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export function GardenBed() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });

    if (!gl) {
      setFailed(true);
      return;
    }

    const program = buildProgram(gl);
    if (!program) {
      setFailed(true);
      return;
    }

    gl.useProgram(program);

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

    const uTexSize = gl.getUniformLocation(program, "uTexSize");
    const uSize = gl.getUniformLocation(program, "uSize");
    const uDpr = gl.getUniformLocation(program, "uDpr");
    const uHeight = gl.getUniformLocation(program, "uHeight");
    const uScale = gl.getUniformLocation(program, "uScale");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uGrow = gl.getUniformLocation(program, "uGrow");
    const uSeed = gl.getUniformLocation(program, "uSeed");
    const uPointer = gl.getUniformLocation(program, "uPointer");
    const uRipples = gl.getUniformLocation(program, "uRipples[0]");
    const uTex = gl.getUniformLocation(program, "uTex");

    gl.uniform1f(uSeed, Math.random() * 10);
    gl.uniform1f(uHeight, BED_HEIGHT);
    gl.uniform1f(uScale, TEXTURE_SCALE);
    gl.uniform1i(uTex, 0);

    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let disposed = false;
    let ready = false;
    let visible = false;
    let growStart = 0;
    let timeOrigin = 0;
    let rafId = 0;
    let lastTick = 0;
    let dpr = 1;

    // Pointer + ripple state (positions in canvas CSS px, y down).
    const targetPointer = { x: -1e4, y: -1e4, z: 0 };
    const easedPointer = { x: -1e4, y: -1e4, z: 0 };
    let lastPointerEvent = 0;
    const ripples: { x: number; y: number; at: number }[] = [];
    const rippleData = new Float32Array(MAX_RIPPLES * 3).fill(-1);

    const toLocal = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      return {
        x,
        y,
        inside: x >= 0 && x <= rect.width && y >= 0 && y <= rect.height,
      };
    };

    const draw = (now: number) => {
      if (disposed || !ready) return;

      const grow = prefersReduced
        ? 1
        : growStart
          ? Math.min((now - growStart) / 1000 / GROW_SECONDS, 1)
          : 0;
      const dt = lastTick ? Math.min((now - lastTick) / 1000, 0.1) : 0;
      lastTick = now;

      const pointerIdle = now - lastPointerEvent > POINTER_IDLE_MS;
      const follow = 1 - Math.exp(-10 * dt);
      easedPointer.x += (targetPointer.x - easedPointer.x) * follow;
      easedPointer.y += (targetPointer.y - easedPointer.y) * follow;
      easedPointer.z +=
        ((pointerIdle ? 0 : targetPointer.z) - easedPointer.z) *
        (1 - Math.exp(-5 * dt));

      rippleData.fill(-1);
      for (let i = 0; i < ripples.length; i++) {
        rippleData[i * 3] = ripples[i].x;
        rippleData[i * 3 + 1] = ripples[i].y;
        rippleData[i * 3 + 2] = (now - ripples[i].at) / 1000;
      }
      while (ripples.length && now - ripples[0].at > RIPPLE_LIFETIME_MS) {
        ripples.shift();
      }

      gl.uniform2f(uSize, canvas.clientWidth, canvas.clientHeight);
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(
        uTime,
        prefersReduced ? 0 : timeOrigin ? (now - timeOrigin) / 1000 : 0
      );
      gl.uniform1f(uGrow, grow);
      gl.uniform3f(
        uPointer,
        easedPointer.x,
        easedPointer.y,
        prefersReduced ? 0 : easedPointer.z
      );
      gl.uniform3fv(uRipples, rippleData);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const tick = (now: number) => {
      if (disposed) return;
      draw(now);
      rafId =
        !prefersReduced && visible ? requestAnimationFrame(tick) : 0;
    };

    const startLoop = () => {
      if (disposed || !ready || !visible || prefersReduced || rafId) return;
      lastTick = 0;
      rafId = requestAnimationFrame(tick);
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      draw(performance.now());
      startLoop();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const { x, y, inside } = toLocal(e);
      if (inside && targetPointer.z === 0) {
        // Entering the bed: start under the cursor instead of gliding in.
        easedPointer.x = x;
        easedPointer.y = y;
      }
      targetPointer.x = x;
      targetPointer.y = y;
      targetPointer.z = inside ? 1 : 0;
      lastPointerEvent = performance.now();
    };

    const handlePointerLeave = () => {
      targetPointer.z = 0;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (prefersReduced) return;
      const { x, y, inside } = toLocal(e);
      if (!inside) return;
      ripples.push({ x, y, at: performance.now() });
      if (ripples.length > MAX_RIPPLES) ripples.shift();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    // Only animate while the bed is on screen, and start growing the first
    // time it scrolls into view so the growth is actually seen.
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible) {
          if (!growStart) {
            growStart = performance.now();
            timeOrigin = growStart;
          }
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    visibilityObserver.observe(canvas);

    if (!prefersReduced) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerdown", handlePointerDown, { passive: true });
      window.addEventListener("blur", handlePointerLeave);
      document.documentElement.addEventListener("pointerleave", handlePointerLeave);
    }

    resize();

    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (disposed) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.uniform2f(
        uTexSize,
        image.naturalWidth || 448,
        image.naturalHeight || 780
      );

      ready = true;
      resize();
      startLoop();
    };
    image.onerror = () => {
      if (disposed) return;
      setFailed(true);
    };
    image.src = TEXTURE_URL;

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      if (!prefersReduced) {
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerdown", handlePointerDown);
        window.removeEventListener("blur", handlePointerLeave);
        document.documentElement.removeEventListener("pointerleave", handlePointerLeave);
      }
      image.onload = null;
      image.onerror = null;
      gl.deleteTexture(texture);
      gl.deleteBuffer(posBuffer);
      gl.deleteProgram(program);
    };
  }, []);

  if (failed) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-garden-bed=""
      className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full"
    />
  );
}
