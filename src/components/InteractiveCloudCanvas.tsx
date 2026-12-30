"use client";

import React, { useEffect, useRef, useState } from "react";

const TEXTURE_URL = "/footer-clouds.jpg";
const STATIC_TIME = 8.0;
const MAX_BUFFER_WIDTH = 1600;

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

/**
 * Interactive cloudscape built from the photographed cloud layer.
 *
 * - Two parallax cloud layers are sampled from the source photograph and
 *   continuously warped by an animated fBm flow field, so the clouds drift and
 *   billow instead of sitting still.
 * - The pointer acts as a warm light source: a soft halo lifts nearby cloud
 *   ridges, a small warm core tracks the cursor, and nearby clouds bulge very
 *   slightly from the light's "reflection".
 * - Everything runs on the GPU in WebGL1; if WebGL or the texture fails the
 *   component falls back to the static image.
 */
const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_mouseActive;
  uniform float u_texAspect;
  uniform sampler2D u_clouds;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 3; i++) {
      value += amp * noise(p);
      p = rot * p * 2.03 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return value;
  }

  // p is centered, height-normalized canvas space (x: -aspect/2..aspect/2, y: -0.5..0.5).
  float cloudLayer(
    vec2 p,
    float aspect,
    float zoom,
    vec2 drift,
    float nscale,
    float warpAmp,
    float t,
    vec2 seed
  ) {
    vec2 q = p * nscale + seed;
    vec2 flow = vec2(
      fbm(q + drift * nscale + vec2(t * 0.105, -t * 0.038)),
      fbm(q + drift * nscale + vec2(5.2 - t * 0.088, 1.3 + t * 0.070))
    ) - 0.5;

    vec2 sp = p + drift + flow * warpAmp;

    // Cover-fit mapping around the canvas center, scaled by zoom.
    float hSpan = max(1.0, aspect / u_texAspect) * zoom;
    float wSpan = hSpan * u_texAspect;
    vec2 uvT = sp / vec2(wSpan, hSpan) + 0.5;

    return dot(texture2D(u_clouds, uvT).rgb, vec3(0.299, 0.587, 0.114));
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
    vec2 m = vec2((u_mouse.x - 0.5) * aspect, u_mouse.y - 0.5);
    float t = u_time;

    vec2 toMouse = p - m;
    float d2 = dot(toMouse, toMouse);
    float active = u_mouseActive;

    // Gentle lensing around the pointer, as if the light reflects off the cloud surface.
    float lens = exp(-d2 * 12.0) * active;
    vec2 pw = p - toMouse * lens * 0.045;

    // Bounded, opposing drifts keep both layers inside the texture forever.
    vec2 driftFar = vec2(0.16 * sin(t * 0.085), 0.045 * sin(t * 0.055 + 1.1));
    vec2 driftNear = vec2(-0.20 * sin(t * 0.066 + 0.6), 0.06 * sin(t * 0.048 + 2.3));

    float lFar = cloudLayer(pw, aspect, 1.22, driftFar, 1.15, 0.045, t, vec2(2.3, 7.1));
    float lNear = cloudLayer(pw, aspect, 1.42, driftNear, 2.4, 0.055, t * 1.2, vec2(8.4, 1.6));

    // Keep the photographic structure of the far layer; feather in near detail.
    float lum = lFar;
    lum = mix(lum, max(lum, lNear * 1.04), 0.28);
    lum = pow(clamp(lum * 1.12, 0.0, 1.0), 1.42);

    vec3 shadow = vec3(0.014, 0.016, 0.020);
    vec3 high = vec3(0.93, 0.915, 0.88);
    vec3 col = mix(shadow, high, lum);

    // Subtle framing vignette (the footer scrim handles top-to-bottom shading).
    float vig = 1.0 - smoothstep(0.60, 1.65, length((uv - 0.5) * vec2(1.0, 1.15)));
    col *= mix(0.82, 1.0, vig);

    // Pointer reflection: cream sheen on cloud ridges + a small warm glowing core.
    float ridge = smoothstep(0.12, 0.75, lum);
    float halo = exp(-d2 * 20.0);
    float sheen = exp(-d2 * 110.0);
    float core = exp(-d2 * 1900.0);

    col += vec3(0.95, 0.92, 0.86) * halo * (0.03 + 0.26 * ridge) * active;
    col += vec3(1.0, 0.93, 0.82) * sheen * (0.02 + 0.12 * ridge) * active;
    col += vec3(0.92, 0.50, 0.14) * core * 0.95 * active;

    // Fine film grain for an organic photographic finish.
    float grain = (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.032;
    col += grain;

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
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

export function InteractiveCloudCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallback, setFallback] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let cleanup: (() => void) | null = null;
    let initObserver: IntersectionObserver | null = null;

    const start = () => {
      if (disposed || cleanup) return;

      const gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        depth: false,
        powerPreference: "low-power",
      });

      if (!gl) {
        setFallback(true);
        return;
      }

      const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      const program = gl.createProgram();

      if (!vert || !frag || !program) {
        if (vert) gl.deleteShader(vert);
        if (frag) gl.deleteShader(frag);
        if (program) gl.deleteProgram(program);
        setFallback(true);
        return;
      }

      gl.attachShader(program, vert);
      gl.attachShader(program, frag);
      gl.linkProgram(program);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteShader(vert);
        gl.deleteShader(frag);
        gl.deleteProgram(program);
        setFallback(true);
        return;
      }

      gl.useProgram(program);

      const posBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );

      const posLoc = gl.getAttribLocation(program, "a_position");
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      const uResolution = gl.getUniformLocation(program, "u_resolution");
      const uTime = gl.getUniformLocation(program, "u_time");
      const uMouse = gl.getUniformLocation(program, "u_mouse");
      const uMouseActive = gl.getUniformLocation(program, "u_mouseActive");
      const uTexAspect = gl.getUniformLocation(program, "u_texAspect");
      const uClouds = gl.getUniformLocation(program, "u_clouds");

      const texture = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);

      // 1x1 placeholder while the cloud photograph decodes.
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([20, 22, 26, 255])
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.uniform1i(uClouds, 0);

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      let loaded = false;
      let rafId = 0;
      let elapsed = 0;
      let lastFrame = 0;
      let visible = true;

      // Pointer state, smoothed in the animation loop.
      const targetMouse = { x: 0.5, y: 0.55 };
      const currentMouse = { x: 0.5, y: 0.55 };
      let targetActive = 0;
      let currentActive = 0;

      const syncSize = () => {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const widthScale = Math.min(1, MAX_BUFFER_WIDTH / Math.max(rect.width * dpr, 1));
        const scale = dpr * widthScale;
        const w = Math.max(1, Math.round(rect.width * scale));
        const h = Math.max(1, Math.round(rect.height * scale));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        gl.viewport(0, 0, canvas.width, canvas.height);
      };

      const draw = (time: number, mouseX: number, mouseY: number, active: number) => {
        gl.uniform2f(uResolution, canvas.width, canvas.height);
        gl.uniform1f(uTime, time);
        gl.uniform2f(uMouse, mouseX, mouseY);
        gl.uniform1f(uMouseActive, active);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      };

      const handlePointerMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const rect = canvas.getBoundingClientRect();
        const inside =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;

        if (inside && rect.width > 0 && rect.height > 0) {
          targetMouse.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
          targetMouse.y = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
          targetActive = 1;
        } else {
          targetActive = 0;
        }
      };

      const handlePointerLeave = () => {
        targetActive = 0;
      };

      let resizeObserver: ResizeObserver | null = null;
      let drawObserver: IntersectionObserver | null = null;
      let image: HTMLImageElement | null = null;

      const renderLoop = (now: number) => {
        if (disposed) return;
        rafId = requestAnimationFrame(renderLoop);

        const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0;
        lastFrame = now;

        if (!loaded || !visible) return;

        elapsed += dt;
        syncSize();

        const followEase = 1 - Math.exp(-dt * 16);
        const activeRate = targetActive > currentActive ? 8 : 3;
        const activeEase = 1 - Math.exp(-dt * activeRate);

        currentMouse.x += (targetMouse.x - currentMouse.x) * followEase;
        currentMouse.y += (targetMouse.y - currentMouse.y) * followEase;
        currentActive += (targetActive - currentActive) * activeEase;

        draw(elapsed, currentMouse.x, currentMouse.y, currentActive);
      };

      const drawStatic = () => {
        syncSize();
        draw(STATIC_TIME, 0.5, 0.55, 0);
      };

      const setupObservers = () => {
        if (typeof ResizeObserver !== "undefined") {
          resizeObserver = new ResizeObserver(() => {
            if (disposed) return;
            syncSize();
            if (prefersReduced && loaded) drawStatic();
          });
          resizeObserver.observe(canvas);
        }

        if (prefersReduced) {
          syncSize();
          drawStatic();
          return;
        }

        if (typeof IntersectionObserver !== "undefined") {
          drawObserver = new IntersectionObserver(
            (entries) => {
              visible = entries[0]?.isIntersecting ?? true;
              lastFrame = 0;
            },
            { threshold: 0.01 }
          );
          drawObserver.observe(canvas);
        }

        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        window.addEventListener("pointerleave", handlePointerLeave);
        window.addEventListener("blur", handlePointerLeave);

        lastFrame = 0;
        rafId = requestAnimationFrame(renderLoop);
      };

      const teardown = () => {
        cancelAnimationFrame(rafId);
        resizeObserver?.disconnect();
        drawObserver?.disconnect();
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerleave", handlePointerLeave);
        window.removeEventListener("blur", handlePointerLeave);
        if (image) {
          image.onload = null;
          image.onerror = null;
        }
        gl.deleteTexture(texture);
        gl.deleteBuffer(posBuffer);
        gl.deleteProgram(program);
        gl.deleteShader(vert);
        gl.deleteShader(frag);
      };

      cleanup = teardown;

      syncSize();

      image = new Image();
      image.decoding = "async";
      image.onload = () => {
        if (disposed) return;
        loaded = true;
        const naturalWidth = image?.naturalWidth || 1344;
        const naturalHeight = image?.naturalHeight || 756;

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.uniform1f(uTexAspect, naturalWidth / naturalHeight);

        setReady(true);
        setupObservers();
      };
      image.onerror = () => {
        if (disposed) return;
        setFallback(true);
      };
      image.src = TEXTURE_URL;
    };

    if (typeof IntersectionObserver !== "undefined") {
      // Defer WebGL setup until the footer is approaching the viewport.
      initObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            initObserver?.disconnect();
            initObserver = null;
            start();
          }
        },
        { rootMargin: "600px 0px" }
      );
      initObserver.observe(canvas);
    } else {
      start();
    }

    return () => {
      disposed = true;
      initObserver?.disconnect();
      cleanup?.();
    };
  }, []);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('${TEXTURE_URL}')` }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ opacity: ready ? 1 : 0 }}
    />
  );
}
