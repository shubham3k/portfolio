// GLSL for the animated dithered wave header.
// Ported verbatim from the three.js shader behind https://www.saadb.me's header
// (ridged Perlin fBm + domain warp + 8x8 Bayer dither + edge fade), converted to
// GLSL ES 3.00 so it can run in raw WebGL2 without shipping three.js.
export const WAVE_VERTEX_SHADER = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const WAVE_FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2  resolution;
uniform float time;
uniform float waveSpeed;
uniform float waveFrequency;
uniform float waveAmplitude;
uniform vec3  waveColor;
uniform vec2  mousePos;
uniform int   enableMouseInteraction;
uniform float mouseRadius;
uniform float colorNum;
uniform float pixelSize;
uniform int   disableEdgeFade;
uniform float lightMode;

out vec4 fragColor;

// --- Perlin noise helpers ---
vec4 mod289(vec4 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
vec2 fade(vec2 t) { return t*t*t*(t*(t*6.0-15.0)+10.0); }

// --- 2D Classic Perlin noise ---
float cnoise(vec2 P) {
  vec4 Pi = floor(P.xyxy) + vec4(0.0, 0.0, 1.0, 1.0);
  vec4 Pf = fract(P.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
  Pi = mod289(Pi);
  vec4 ix = Pi.xzxz, iy = Pi.yyww;
  vec4 fx = Pf.xzxz, fy = Pf.yyww;
  vec4 i = permute(permute(ix) + iy);
  vec4 gx = fract(i * (1.0/41.0)) * 2.0 - 1.0;
  vec4 gy = abs(gx) - 0.5;
  vec4 tx = floor(gx + 0.5);
  gx = gx - tx;
  vec2 g00 = vec2(gx.x, gy.x), g10 = vec2(gx.y, gy.y);
  vec2 g01 = vec2(gx.z, gy.z), g11 = vec2(gx.w, gy.w);
  vec4 norm = taylorInvSqrt(vec4(dot(g00,g00), dot(g01,g01), dot(g10,g10), dot(g11,g11)));
  g00 *= norm.x; g01 *= norm.y; g10 *= norm.z; g11 *= norm.w;
  float n00 = dot(g00, vec2(fx.x, fy.x));
  float n10 = dot(g10, vec2(fx.y, fy.y));
  float n01 = dot(g01, vec2(fx.z, fy.z));
  float n11 = dot(g11, vec2(fx.w, fy.w));
  vec2 fade_xy = fade(Pf.xy);
  vec2 n_x = mix(vec2(n00, n01), vec2(n10, n11), fade_xy.x);
  return 2.3 * mix(n_x.x, n_x.y, fade_xy.y);
}

// --- fBm with ridged turbulence (abs) ---
const int OCTAVES = 4;
float fbm(vec2 p) {
  float value = 0.0, amp = 1.0, freq = waveFrequency;
  for (int i = 0; i < OCTAVES; i++) {
    value += amp * abs(cnoise(p));
    p *= freq;
    amp *= waveAmplitude;
  }
  return value;
}

// --- Domain-warped pattern ---
float pattern(vec2 p) {
  return fbm(p + fbm(p - time * waveSpeed));
}

// --- Bayer 8x8 dithering (inline) ---
const float bayer8x8[64] = float[64](
   0.0/64.0, 48.0/64.0, 12.0/64.0, 60.0/64.0,  3.0/64.0, 51.0/64.0, 15.0/64.0, 63.0/64.0,
  32.0/64.0, 16.0/64.0, 44.0/64.0, 28.0/64.0, 35.0/64.0, 19.0/64.0, 47.0/64.0, 31.0/64.0,
   8.0/64.0, 56.0/64.0,  4.0/64.0, 52.0/64.0, 11.0/64.0, 59.0/64.0,  7.0/64.0, 55.0/64.0,
  40.0/64.0, 24.0/64.0, 36.0/64.0, 20.0/64.0, 43.0/64.0, 27.0/64.0, 39.0/64.0, 23.0/64.0,
   2.0/64.0, 50.0/64.0, 14.0/64.0, 62.0/64.0,  1.0/64.0, 49.0/64.0, 13.0/64.0, 61.0/64.0,
  34.0/64.0, 18.0/64.0, 46.0/64.0, 30.0/64.0, 33.0/64.0, 17.0/64.0, 45.0/64.0, 29.0/64.0,
  10.0/64.0, 58.0/64.0,  6.0/64.0, 54.0/64.0,  9.0/64.0, 57.0/64.0,  5.0/64.0, 53.0/64.0,
  42.0/64.0, 26.0/64.0, 38.0/64.0, 22.0/64.0, 41.0/64.0, 25.0/64.0, 37.0/64.0, 21.0/64.0
);

vec3 applyDither(vec3 color) {
  vec2 sc = floor(gl_FragCoord.xy / pixelSize);
  int x = int(mod(sc.x, 8.0));
  int y = int(mod(sc.y, 8.0));
  float threshold = bayer8x8[y * 8 + x] - 0.25;
  float s = 1.0 / (colorNum - 1.0);
  color += threshold * s;
  color = clamp(color - 0.2, 0.0, 1.0);
  return floor(color * (colorNum - 1.0) + 0.5) / (colorNum - 1.0);
}

void main() {
  // Pixelate coordinates for the blocky retro look
  vec2 pixelCoord = floor(gl_FragCoord.xy / pixelSize) * pixelSize;

  // Centered, aspect-corrected UV
  vec2 uv = pixelCoord / resolution.xy;
  uv -= 0.5;
  uv.x *= resolution.x / resolution.y;

  float f = pattern(uv);

  // Mouse interaction
  if (enableMouseInteraction == 1) {
    vec2 mouseNDC = (mousePos / resolution - 0.5) * vec2(1.0, -1.0);
    mouseNDC.x *= resolution.x / resolution.y;
    float dist = length(uv - mouseNDC);
    f -= 0.5 * (1.0 - smoothstep(0.0, mouseRadius, dist));
  }

  // Edge fade — bleeds into the page background
  if (disableEdgeFade == 0) {
    vec2 rawUV = pixelCoord / resolution.xy;
    float edgeFade = smoothstep(0.0, 0.3, rawUV.y)     // bottom fade
                   * smoothstep(1.0, 0.95, rawUV.y);   // top fade (subtle)
    f *= edgeFade;
  }

  // Color + dither
  vec3 col = applyDither(mix(vec3(0.051, 0.024, 0.016), waveColor, f));

  if (lightMode > 0.5) {
    // Paper theme: print only the red dithered ink over the light background
    // instead of letting the dark base colour show through as noise.
    float ink = dot(col, vec3(0.299, 0.587, 0.114));
    float coverage = smoothstep(0.055, 0.34, ink) * 0.84;
    fragColor = vec4(col, coverage);
    return;
  }

  // Alpha from luminance — dark dithered areas become transparent
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  fragColor = vec4(col, smoothstep(0.0, 0.05, lum));
}`;
