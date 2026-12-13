import React, { useEffect, useRef, useState } from 'react';

export type ShaderPreset =
  | 'canopy'
  | 'aurora'
  | 'ambient'
  | 'harvest'
  | 'teal'
  | 'crimson'
  | 'plum'
  | 'sunrise';

interface BotanicalShaderCanvasProps {
  preset?: ShaderPreset;
  className?: string;
  intensity?: number;
  interactive?: boolean;
  /** Target frames per second for the animation loop. Defaults to 30. */
  fps?: number;
  /**
  * Backing-store resolution relative to the CSS box. The shader is a soft,
  * organic wash, so rendering it below device resolution is visually
  * indistinguishable while cutting fragment work dramatically.
  */
  resolutionScale?: number;
}

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

/**
 * Performance notes
 * -----------------
 * The previous shader evaluated five-octave fBm roughly ten times per pixel,
 * at full device resolution, for every canvas on the page, at 60fps, even when
 * the canvas was scrolled far out of view. This version keeps the same look
 * with:
 *  - three-octave noise and four fBm evaluations per pixel
 *  - a sub-resolution backing store (upscaled by the compositor)
 *  - a capped frame-rate (30fps by default)
 *  - IntersectionObserver pausing for off-screen canvases
 *  - resize work confined to a ResizeObserver (no per-frame layout reads)
 *  - a single static frame when the user prefers reduced motion
 */
const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 v_uv;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_intensity;
  uniform vec3 u_colorA;
  uniform vec3 u_colorB;
  uniform vec3 u_colorC;
  uniform vec3 u_colorAccent;
  uniform float u_isLight;

  float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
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
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 3; i++) {
  v += a * noise(p);
  p = rot * p * 2.05 + vec2(1.7, 9.2);
  a *= 0.5;
  }
  return v;
  }

  // Organic pollen / dew field
  float particles(vec2 uv, float t) {
  float glow = 0.0;
  for (int i = 0; i < 7; i++) {
  float fi = float(i);
  vec2 seed = vec2(fi * 13.7, fi * 7.3);
  vec2 pos = vec2(
  fract(hash(seed) + t * (0.015 + 0.01 * hash(seed + 1.1)) + sin(t * 0.4 + fi) * 0.055),
  fract(hash(seed + 4.2) + t * (0.010 + 0.008 * hash(seed + 2.3)) + cos(t * 0.35 + fi) * 0.045)
  );
  float d = length((uv - pos) * vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0));
  float pulse = 0.55 + 0.45 * sin(t * 2.1 + fi * 1.9);
  glow += smoothstep(0.060, 0.0, d) * 0.24 * pulse;
  }
  return glow;
  }

  void main() {
  vec2 uv = gl_FragCoord.xy / max(u_resolution.xy, vec2(1.0));
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y);

  float t = u_time * 0.20;

  // ---------- Layered domain warping (4 fBm evaluations) ----------
  vec2 q = vec2(
  fbm(p * 1.30 + vec2(0.0, t * 0.45)),
  fbm(p * 1.30 + vec2(5.2, -t * 0.35))
  );

  float f = fbm(p * 1.55 + 1.35 * q);

  // ---------- Aurora curtain ----------
  float curtainNoise = fbm(vec2(p.x * 1.10 + q.x * 0.55 + t * 0.10, p.y * 2.25 - t * 1.6));
  float curtain = smoothstep(0.48, 0.92, curtainNoise);
  curtain *= 0.55 + 0.45 * sin(p.x * 5.5 + f * 6.0 + t * 1.4);

  // ---------- Terraced agricultural contours ----------
  float contour = sin((p.y * 5.2 + f * 4.1 - t * 0.45) * 3.14159);
  float ridge = smoothstep(0.54, 0.99, contour) * 0.14;

  // ---------- Sun shafts ----------
  float ray = sin((uv.x * 1.55 - uv.y * 0.92) * 4.6 + t * 0.85 + f * 2.2);
  float shaft = smoothstep(0.34, 1.0, ray) * 0.12 * (1.0 - uv.y * 0.42);

  // ---------- Colour construction ----------
  vec3 col = mix(u_colorA, u_colorB, clamp(f * 1.40, 0.0, 1.0));
  col = mix(col, u_colorC, clamp(length(q) * 0.85 + f * 0.20, 0.0, 1.0));
  col = mix(col, u_colorAccent, clamp(pow(q.x, 2.0) * 0.55 + ridge, 0.0, 0.70));

  // Iridescent botanical sheen
  col += mix(u_colorC, u_colorAccent, 0.5) * (curtain * 0.18);

  // Warm sun bloom
  col += u_colorAccent * shaft;

  // Interactive cursor halo
  vec2 mouseScaled = vec2(u_mouse.x * aspect, u_mouse.y);
  float mouseGlow = smoothstep(0.55, 0.0, length(p - mouseScaled)) * 0.18;
  col += mix(u_colorC, u_colorAccent, 0.55) * mouseGlow;

  // Pollen / dew sparkle
  col += u_colorAccent * particles(uv, u_time) * (u_isLight > 0.5 ? 0.30 : 0.85);

  // Tiny stars on dark presets
  if (u_isLight < 0.5) {
  float star = step(0.9986, hash(floor(uv * vec2(360.0, 220.0))));
  col += vec3(0.85, 0.92, 0.75) * star * 0.18;
  }

  // Soft vignette for depth (dark presets only)
  if (u_isLight < 0.5) {
  float vig = smoothstep(1.35, 0.25, length(uv - 0.5) * 1.25);
  col *= mix(0.76, 1.06, vig);
  }

  // Gentle filmic grade
  col = pow(max(col, vec3(0.0)), vec3(0.94));
  col = mix(col, col * vec3(1.015, 1.005, 0.975), 0.6);

  // Fine grain
  col += (hash(gl_FragCoord.xy + fract(u_time) * 97.0) - 0.5) * 0.020;

  col = mix(u_colorA, col, clamp(u_intensity, 0.1, 1.4));
  gl_FragColor = vec4(col, 1.0);
  }
`;

const PRESET_PALETTES: Record<
  ShaderPreset,
  {
  colorA: [number, number, number];
  colorB: [number, number, number];
  colorC: [number, number, number];
  accent: [number, number, number];
  isLight: number;
  fallbackCss: string;
  }
> = {
  canopy: {
  colorA: [0.025, 0.12, 0.07], // #061F12 deep canopy
  colorB: [0.09, 0.36, 0.22], // #165B38 forest
  colorC: [0.05, 0.58, 0.53], // #0D9488 monsoon teal
  accent: [0.98, 0.76, 0.22], // #FBC238 sunlit gold
  isLight: 0,
  fallbackCss: 'linear-gradient(135deg, #061F12 0%, #165B38 50%, #0D9488 100%)',
  },
  aurora: {
  colorA: [0.035, 0.18, 0.11],
  colorB: [0.13, 0.57, 0.34],
  colorC: [0.07, 0.64, 0.60],
  accent: [0.96, 0.68, 0.14],
  isLight: 0,
  fallbackCss: 'linear-gradient(135deg, #082A1A 0%, #279B5E 55%, #0D9488 100%)',
  },
  ambient: {
  colorA: [0.955, 0.975, 0.950], // #F4F9F2
  colorB: [0.86, 0.96, 0.89], // #DBF5E3
  colorC: [0.84, 0.97, 0.96], // #D6F7F5
  accent: [0.99, 0.93, 0.75], // warm golden mist
  isLight: 1,
  fallbackCss: 'radial-gradient(circle at 20% 20%, #DAF4E4 0%, #F4F8F2 60%, #FEF3C7 100%)',
  },
  harvest: {
  colorA: [0.18, 0.09, 0.02],
  colorB: [0.56, 0.23, 0.04],
  colorC: [0.09, 0.37, 0.22],
  accent: [0.99, 0.76, 0.18],
  isLight: 0,
  fallbackCss: 'linear-gradient(135deg, #3A1603 0%, #B45309 50%, #165B38 100%)',
  },
  teal: {
  colorA: [0.03, 0.15, 0.20],
  colorB: [0.06, 0.46, 0.43],
  colorC: [0.15, 0.61, 0.37],
  accent: [0.35, 0.90, 0.82],
  isLight: 0,
  fallbackCss: 'linear-gradient(135deg, #082F49 0%, #0F766E 55%, #279B5E 100%)',
  },
  crimson: {
  colorA: [0.22, 0.04, 0.07],
  colorB: [0.56, 0.10, 0.14],
  colorC: [0.76, 0.28, 0.07],
  accent: [0.99, 0.72, 0.32],
  isLight: 0,
  fallbackCss: 'linear-gradient(135deg, #3F0A0A 0%, #991B1B 55%, #C2410C 100%)',
  },
  plum: {
  colorA: [0.13, 0.05, 0.24],
  colorB: [0.36, 0.13, 0.55],
  colorC: [0.07, 0.47, 0.42],
  accent: [0.96, 0.72, 0.28],
  isLight: 0,
  fallbackCss: 'linear-gradient(135deg, #2E1065 0%, #7E22CE 55%, #0F766E 100%)',
  },
  sunrise: {
  colorA: [0.24, 0.10, 0.04],
  colorB: [0.72, 0.32, 0.08],
  colorC: [0.12, 0.38, 0.30],
  accent: [1.0, 0.86, 0.38],
  isLight: 0,
  fallbackCss: 'linear-gradient(135deg, #431407 0%, #B45309 48%, #0F766E 100%)',
  },
};

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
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

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const BotanicalShaderCanvas: React.FC<BotanicalShaderCanvasProps> = ({
  preset = 'canopy',
  className = '',
  intensity = 1.0,
  interactive = true,
  fps = 30,
  resolutionScale,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef<[number, number]>([0.65, 0.4]);
  const [fallback, setFallback] = useState(false);

  const palette = PRESET_PALETTES[preset] || PRESET_PALETTES.canopy;
  // Soft washes look identical at a fraction of the pixels; interactive hero
  // canvases keep a little more detail than pure decorative ones.
  const renderScale = resolutionScale ?? (interactive ? 0.7 : 0.5);

  useEffect(() => {
  const canvas = canvasRef.current;
  if (!canvas) return;

  const gl = canvas.getContext('webgl', {
  alpha: false,
  antialias: false,
  depth: false,
  stencil: false,
  powerPreference: 'low-power',
  preserveDrawingBuffer: false,
  });

  if (!gl) {
  setFallback(true);
  return;
  }

  const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vert || !frag) {
  setFallback(true);
  return;
  }

  const program = gl.createProgram();
  if (!program) {
  setFallback(true);
  return;
  }
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
  setFallback(true);
  return;
  }

  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
  gl.ARRAY_BUFFER,
  new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
  gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, 'u_resolution');
  const uTime = gl.getUniformLocation(program, 'u_time');
  const uMouse = gl.getUniformLocation(program, 'u_mouse');
  const uInt = gl.getUniformLocation(program, 'u_intensity');
  const uColA = gl.getUniformLocation(program, 'u_colorA');
  const uColB = gl.getUniformLocation(program, 'u_colorB');
  const uColC = gl.getUniformLocation(program, 'u_colorC');
  const uAcc = gl.getUniformLocation(program, 'u_colorAccent');
  const uLight = gl.getUniformLocation(program, 'u_isLight');

  // Static uniform values are uploaded once per context, not once per frame.
  gl.uniform1f(uInt, intensity);
  gl.uniform3fv(uColA, palette.colorA);
  gl.uniform3fv(uColB, palette.colorB);
  gl.uniform3fv(uColC, palette.colorC);
  gl.uniform3fv(uAcc, palette.accent);
  gl.uniform1f(uLight, palette.isLight);

  let cssWidth = 0;
  let cssHeight = 0;
  const box = { left: 0, top: 0, width: 0, height: 0 };
  let boxDirty = true;

  const resize = () => {
  if (!canvas) return;
  const nextW = canvas.clientWidth;
  const nextH = canvas.clientHeight;
  if (nextW <= 0 || nextH <= 0) return;
  if (nextW === cssWidth && nextH === cssHeight) return;

  // Cache the box here (once per real resize) so pointer moves never have to
  // read layout — that would force a style flush on every mouse event.
  const rect = canvas.getBoundingClientRect();
  box.left = rect.left;
  box.top = rect.top;
  box.width = rect.width;
  box.height = rect.height;
  boxDirty = false;

  cssWidth = nextW;
  cssHeight = nextH;

  const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
  const width = Math.max(1, Math.round(nextW * dpr * renderScale));
  const height = Math.max(1, Math.round(nextH * dpr * renderScale));

  if (canvas.width !== width || canvas.height !== height) {
  canvas.width = width;
  canvas.height = height;
  gl.viewport(0, 0, width, height);
  }
  };

  resize();

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let isVisible = true;
  const io =
  typeof IntersectionObserver !== 'undefined'
  ? new IntersectionObserver(
  (entries) => {
  isVisible = entries.some((entry) => entry.isIntersecting);
  },
  { rootMargin: '120px' }
  )
  : null;
  io?.observe(canvas);

  const reduced = prefersReducedMotion();
  const frameInterval = 1000 / Math.max(8, Math.min(fps, 60));
  const start = performance.now();

  let rafId = 0;
  let lastDraw = 0;
  let disposed = false;

  const draw = (now: number) => {
  const elapsed = reduced ? 3.2 : (now - start) * 0.001;
  gl.uniform2f(uRes, canvas.width, canvas.height);
  gl.uniform1f(uTime, elapsed);
  gl.uniform2f(uMouse, mouseRef.current[0], mouseRef.current[1]);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  const loop = (now: number) => {
  if (disposed) return;
  rafId = requestAnimationFrame(loop);

  if (!isVisible || document.hidden) return;
  if (now - lastDraw < frameInterval) return;
  lastDraw = now;

  draw(now);
  };

  if (reduced) {
  // One static, fully-detailed frame — no animation loop at all.
  resize();
  draw(start);
  } else {
  rafId = requestAnimationFrame(loop);
  }

  const handlePointerMove = (e: PointerEvent) => {
  if (!interactive || !canvas) return;
  if (boxDirty) {
  const rect = canvas.getBoundingClientRect();
  box.left = rect.left;
  box.top = rect.top;
  box.width = rect.width;
  box.height = rect.height;
  boxDirty = false;
  }
  if (box.width <= 0 || box.height <= 0) return;
  const nx = (e.clientX - box.left) / box.width;
  const ny = 1.0 - (e.clientY - box.top) / box.height;
  mouseRef.current = [Math.max(0, Math.min(1, nx)), Math.max(0, Math.min(1, ny))];
  };

  const markBoxDirty = () => {
  boxDirty = true;
  };

  if (interactive && !reduced) {
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('scroll', markBoxDirty, { passive: true });
  window.addEventListener('resize', markBoxDirty, { passive: true });
  }

  const handleVisibility = () => {
  lastDraw = 0;
  };
  document.addEventListener('visibilitychange', handleVisibility);

  return () => {
  disposed = true;
  cancelAnimationFrame(rafId);
  ro.disconnect();
  io?.disconnect();
  document.removeEventListener('visibilitychange', handleVisibility);
  if (interactive) {
  window.removeEventListener('pointermove', handlePointerMove);
  window.removeEventListener('scroll', markBoxDirty);
  window.removeEventListener('resize', markBoxDirty);
  }
  gl.deleteBuffer(buffer);
  gl.deleteProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);
  };
  }, [preset, intensity, interactive, fps, renderScale, palette]);

  if (fallback) {
  return (
  <div
  className={`pointer-events-none ${className}`}
  style={{ background: palette.fallbackCss }}
  aria-hidden="true"
  />
  );
  }

  return (
  <canvas
  ref={canvasRef}
  className={`pointer-events-none block h-full w-full ${className}`}
  aria-hidden="true"
  />
  );
};
