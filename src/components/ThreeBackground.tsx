import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Three.js aurora + grain background, fixed behind the whole site.
 * Same subtle Geist wash as the previous raw-WebGL version (pale
 * blue/mint/pink in light, deep blue/teal on pure black in dark), slow
 * drift, gentle scroll parallax, soft mouse influence.
 * Perf guards: lazy chunk (imported via React.lazy in App), 0.6 render
 * scale, DPR capped at 1.25, 30fps cap, pauses when the tab is hidden,
 * single static frame under prefers-reduced-motion, silently absent if
 * WebGL is unavailable.
 */

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAG = /* glsl */ `
precision mediump float;
varying vec2 vUv;
uniform vec2 u_res;
uniform float u_time;
uniform float u_scroll;
uniform float u_dark;
uniform vec2 u_mouse;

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
  float a = 0.55;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(11.3, 7.1);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv;
  vec2 p = uv;
  p.x *= u_res.x / u_res.y;
  float t = u_time * 0.016;
  vec2 drift = vec2(t, -t * 0.6 + u_scroll * 0.00012);
  vec2 m = (u_mouse - 0.5) * 0.06;

  float n1 = fbm(p * 1.6 + drift + m);
  float n2 = fbm(p * 2.4 - drift * 0.7 + 4.7 - m);
  float aurora = smoothstep(0.35, 0.95, n1 * 0.65 + n2 * 0.45);
  float falloff = mix(0.35, 1.0, pow(uv.y, 1.4));
  float grain = (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.013;

  vec3 lightBase = vec3(1.0);
  vec3 lightTint = mix(vec3(0.86, 0.92, 0.98), vec3(0.88, 0.98, 0.94), n2);
  lightTint = mix(lightTint, vec3(0.97, 0.90, 0.94), smoothstep(0.55, 0.9, n1) * 0.5);
  vec3 lightCol = mix(lightBase, lightTint, aurora * falloff * 0.42);

  vec3 darkBase = vec3(0.0);
  vec3 darkTint = mix(vec3(0.015, 0.05, 0.11), vec3(0.01, 0.09, 0.08), n2);
  darkTint = mix(darkTint, vec3(0.07, 0.03, 0.10), smoothstep(0.55, 0.9, n1) * 0.45);
  vec3 darkCol = mix(darkBase, darkTint, aurora * falloff * 0.85);

  vec3 col = mix(lightCol, darkCol, u_dark) + grain * mix(0.25, 1.0, u_dark);
  gl_FragColor = vec4(col, 1.0);
}
`;

export function ThreeBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power',
      });
    } catch {
      return; // Fallback: plain Geist canvas, no wash.
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = {
      u_res: { value: new THREE.Vector2(2, 2) },
      u_time: { value: 0 },
      u_scroll: { value: window.scrollY },
      u_dark: { value: document.documentElement.dataset.theme === 'dark' ? 1 : 0 },
      u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
    };
    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });
    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let darkTarget = uniforms.u_dark.value;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let raf = 0;
    let running = false;
    let last = 0;
    const start = performance.now();

    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.25) * 0.6;
      const w = Math.max(2, Math.floor(window.innerWidth * scale));
      const h = Math.max(2, Math.floor(window.innerHeight * scale));
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      uniforms.u_res.value.set(w, h);
    };
    resize();

    const draw = (now: number) => {
      uniforms.u_dark.value += (darkTarget - uniforms.u_dark.value) * 0.14;
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      uniforms.u_mouse.value.set(mouse.x, mouse.y);
      uniforms.u_time.value = reduced ? 12 : (now - start) / 1000;
      renderer.render(scene, camera);
    };

    const loop = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / 30) return; // 30fps cap
      last = now;
      draw(now);
    };
    const startLoop = () => {
      if (running || reduced) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stopLoop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    if (reduced) draw(performance.now());
    else startLoop();

    const onVisibility = () => (document.hidden ? stopLoop() : startLoop());
    const onResize = () => {
      resize();
      if (reduced) draw(performance.now());
    };
    const onScroll = () => {
      uniforms.u_scroll.value = window.scrollY;
    };
    const onMouse = (e: MouseEvent) => {
      mouse.tx = e.clientX / Math.max(1, window.innerWidth);
      mouse.ty = 1 - e.clientY / Math.max(1, window.innerHeight);
    };
    const themeObserver = new MutationObserver(() => {
      darkTarget = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
      if (reduced) {
        uniforms.u_dark.value = darkTarget;
        draw(performance.now());
      } else {
        startLoop();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    if (!reduced) window.addEventListener('mousemove', onMouse, { passive: true });

    return () => {
      stopLoop();
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouse);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="webgl-bg"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: -1,
        pointerEvents: 'none',
      }}
    />
  );
}
