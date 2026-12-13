import React, { useEffect, useRef, useState } from 'react';

interface WeatherAtmosphereShaderProps {
  condition?: string;
  temperature?: number;
  className?: string;
  /** Target frames per second. Weather washes are ambient; 24 is plenty. */
  fps?: number;
}

const VERT_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

/**
 * Same atmosphere as before, with the cost brought under control:
 * three-octave noise, a half-resolution backing store, a 24fps cap, no
 * per-frame layout reads and automatic pausing when scrolled out of view.
 */
const FRAG_SRC = `
  precision highp float;
  varying vec2 v_uv;
  uniform vec2 u_res;
  uniform float u_time;
  uniform float u_rain;
  uniform float u_sun;
  uniform float u_temp;

  float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
  mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
  mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
  u.y
  );
  }

  float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.86, 0.51, -0.51, 0.86);
  for (int i = 0; i < 3; i++) {
  v += a * noise(p);
  p = rot * p * 2.05 + vec2(3.1, 7.4);
  a *= 0.5;
  }
  return v;
  }

  void main() {
  vec2 uv = gl_FragCoord.xy / max(u_res, vec2(1.0));
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y);

  float t = u_time * 0.22;
  float warmth = clamp((u_temp - 16.0) / 22.0, 0.0, 1.0);

  vec3 coolSkyTop = vec3(0.025, 0.16, 0.28);
  vec3 coolSkyBot = vec3(0.04, 0.50, 0.48);
  vec3 warmSkyTop = vec3(0.05, 0.28, 0.32);
  vec3 warmSkyBot = vec3(0.96, 0.54, 0.15);
  vec3 rainSkyTop = vec3(0.035, 0.09, 0.18);
  vec3 rainSkyBot = vec3(0.08, 0.29, 0.36);

  vec3 topCol = mix(coolSkyTop, warmSkyTop, warmth * u_sun);
  vec3 botCol = mix(coolSkyBot, warmSkyBot, warmth * u_sun * 0.82);
  topCol = mix(topCol, rainSkyTop, u_rain);
  botCol = mix(botCol, rainSkyBot, u_rain);

  vec3 col = mix(botCol, topCol, pow(uv.y, 0.78));

  // Atmospheric glow near the horizon
  float horizon = smoothstep(0.0, 0.55, uv.y) * (1.0 - smoothstep(0.35, 1.0, uv.y));
  col += mix(vec3(0.98, 0.62, 0.24), vec3(0.30, 0.78, 0.68), u_sun) * horizon * 0.10 * (1.0 - u_rain * 0.5);

  // Two cloud layers
  float cloudA = fbm(p * 1.55 + vec2(t * 0.36, -t * 0.10));
  float cloudB = fbm(p * 2.40 + vec2(-t * 0.18, t * 0.14) + cloudA * 1.2);
  float bandA = smoothstep(0.44, 0.86, cloudA);
  float bandB = smoothstep(0.52, 0.92, cloudB);

  vec3 cloudLit = mix(vec3(0.93, 0.98, 0.94), vec3(0.98, 0.84, 0.62), warmth * u_sun * 0.7);
  vec3 cloudDark = mix(vec3(0.50, 0.64, 0.72), vec3(0.26, 0.34, 0.42), u_rain);
  vec3 cloudCol = mix(cloudLit, cloudDark, u_rain * 0.85 + uv.y * 0.15);
  col = mix(col, cloudCol, bandA * (0.20 + u_rain * 0.22));
  col = mix(col, cloudCol * 1.04, bandB * 0.12 * (1.0 - u_rain * 0.4));

  // Solar corona and disc
  vec2 sunPos = vec2(0.80 * aspect, 0.80);
  float sunDist = length(p - sunPos);
  float corona = smoothstep(0.70, 0.0, sunDist) * u_sun;
  col += vec3(1.0, 0.82, 0.40) * corona * 0.55 * (1.0 - u_rain * 0.75);
  col += vec3(1.0, 0.94, 0.72) * smoothstep(0.13, 0.0, sunDist) * u_sun * 0.85 * (1.0 - u_rain * 0.8);

  // Diagonal sun rays
  float ray = sin((uv.x * 1.2 - uv.y * 0.8) * 7.0 + t * 0.6);
  float rays = smoothstep(0.55, 1.0, ray) * smoothstep(0.9, 0.0, sunDist) * 0.10 * u_sun * (1.0 - u_rain);
  col += vec3(1.0, 0.88, 0.58) * rays;

  // Rain streaks and drifting droplets
  if (u_rain > 0.05) {
  vec2 rainUv = vec2(p.x * 18.0 + p.y * 2.5, p.y * 5.0 + u_time * 4.2);
  float streak = smoothstep(0.87, 0.995, noise(rainUv));
  col += vec3(0.58, 0.91, 0.98) * streak * u_rain * 0.30;

  float drop = smoothstep(0.992, 1.0, hash(floor((p + vec2(0.0, u_time * 0.35)) * vec2(90.0, 45.0))));
  col += vec3(0.76, 0.96, 1.0) * drop * u_rain * 0.22;
  }

  // Low mist band
  float mist = smoothstep(0.30, 0.0, uv.y) * smoothstep(0.42, 0.92, fbm(p * 2.0 + vec2(t * 0.2, 0.0)));
  col = mix(col, vec3(0.72, 0.89, 0.84), mist * 0.18 * (1.0 - u_rain));

  // Vignette + grade + grain
  float vig = smoothstep(1.45, 0.25, length(uv - 0.5) * 1.25);
  col *= mix(0.80, 1.06, vig);
  col = pow(max(col, vec3(0.0)), vec3(0.93));
  col += (hash(gl_FragCoord.xy + fract(u_time) * 73.0) - 0.5) * 0.018;

  gl_FragColor = vec4(col, 1.0);
  }
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
  gl.deleteShader(s);
  return null;
  }
  return s;
}

export const WeatherAtmosphereShader: React.FC<WeatherAtmosphereShaderProps> = ({
  condition = 'Clear',
  temperature = 28,
  className = '',
  fps = 24,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallback, setFallback] = useState(false);

  const lower = condition.toLowerCase();
  const isRain = /rain|drizzle|storm|shower|thunder/.test(lower) ? 1.0 : 0.0;
  const isSun = /clear|sun|fair/.test(lower) ? 1.0 : /cloud|mist|fog|haze/.test(lower) ? 0.35 : 0.65;

  useEffect(() => {
  const canvas = canvasRef.current;
  if (!canvas) return;

  const gl = canvas.getContext('webgl', {
  alpha: false,
  antialias: false,
  depth: false,
  stencil: false,
  powerPreference: 'low-power',
  });
  if (!gl) {
  setFallback(true);
  return;
  }

  const v = compile(gl, gl.VERTEX_SHADER, VERT_SRC);
  const f = compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!v || !f) {
  setFallback(true);
  return;
  }

  const prog = gl.createProgram();
  if (!prog) {
  setFallback(true);
  return;
  }
  gl.attachShader(prog, v);
  gl.attachShader(prog, f);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
  setFallback(true);
  return;
  }

  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
  gl.ARRAY_BUFFER,
  new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
  gl.STATIC_DRAW
  );

  const loc = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'u_res');
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uRain = gl.getUniformLocation(prog, 'u_rain');
  const uSun = gl.getUniformLocation(prog, 'u_sun');
  const uTemp = gl.getUniformLocation(prog, 'u_temp');

  gl.uniform1f(uRain, isRain);
  gl.uniform1f(uSun, isSun);
  gl.uniform1f(uTemp, temperature);

  let cssWidth = 0;
  let cssHeight = 0;

  const resize = () => {
  if (!canvas) return;
  const nextW = canvas.clientWidth;
  const nextH = canvas.clientHeight;
  if (nextW <= 0 || nextH <= 0) return;
  if (nextW === cssWidth && nextH === cssHeight) return;

  cssWidth = nextW;
  cssHeight = nextH;

  const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
  const w = Math.max(1, Math.round(nextW * dpr * 0.5));
  const h = Math.max(1, Math.round(nextH * dpr * 0.5));
  if (canvas.width !== w || canvas.height !== h) {
  canvas.width = w;
  canvas.height = h;
  gl.viewport(0, 0, w, h);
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

  const reduced =
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const frameInterval = 1000 / Math.max(8, Math.min(fps, 60));
  let rafId = 0;
  let lastDraw = 0;
  let disposed = false;
  const t0 = performance.now();

  const draw = (now: number) => {
  gl.uniform2f(uRes, canvas.width, canvas.height);
  gl.uniform1f(uTime, reduced ? 1.5 : (now - t0) * 0.001);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  const tick = (now: number) => {
  if (disposed) return;
  rafId = requestAnimationFrame(tick);
  if (!isVisible || document.hidden) return;
  if (now - lastDraw < frameInterval) return;
  lastDraw = now;
  draw(now);
  };

  if (reduced) {
  resize();
  draw(t0);
  } else {
  rafId = requestAnimationFrame(tick);
  }

  return () => {
  disposed = true;
  cancelAnimationFrame(rafId);
  ro.disconnect();
  io?.disconnect();
  gl.deleteBuffer(buf);
  gl.deleteProgram(prog);
  gl.deleteShader(v);
  gl.deleteShader(f);
  };
  }, [isRain, isSun, temperature, fps]);

  if (fallback) {
  return (
  <div
  className={`pointer-events-none ${className}`}
  style={{
  background: isRain
  ? 'linear-gradient(135deg, #0F172A 0%, #0F766E 60%, #1E293B 100%)'
  : 'linear-gradient(135deg, #0F766E 0%, #0284C7 55%, #F59E0B 100%)',
  }}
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
