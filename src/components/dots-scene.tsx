"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mulberry32 } from "@/lib/random";
import { sampleDots } from "@/lib/sample";
import { drawShape, isPicture, type Shape } from "@/lib/shapes";
import type { ThemeId } from "@/lib/themes";

const COUNT = 30000;
const SECONDS = 1.7;

const VERTEX = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute float aSeed;
  uniform float uTime, uFlow, uScale, uDot;
  uniform vec2 uPointer;
  varying float vLight, vAccent;
  void main() {
    float t = smoothstep(0.0, 1.0, clamp(uTime * 1.6 - aSeed * 0.6, 0.0, 1.0));
    vec3 p = mix(aFrom, aTo, t);
    float loose = sin(t * 3.14159);
    p.xy += loose * 0.28 * vec2(sin(aSeed * 71.0 + p.y * 3.0), cos(aSeed * 53.0 + p.x * 3.0));
    p.xy += 0.004 * vec2(sin(uFlow + aSeed * 40.0), cos(uFlow * 0.8 + aSeed * 60.0));
    vec2 away = p.xy - uPointer;
    float d = length(away);
    p.xy += (away / max(d, 0.001)) * 0.035 * smoothstep(0.22, 0.0, d);
    vLight = abs(p.z);
    vAccent = smoothstep(0.02, 0.2, -p.z);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p.xy * uScale, 0.0, 1.0);
    gl_PointSize = uDot * (0.55 + vLight * 0.95);
  }
`;
const FRAGMENT = /* glsl */ `
  uniform vec3 uColor, uAccent;
  varying float vLight, vAccent;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(mix(uColor, uAccent, vAccent), smoothstep(0.5, 0.34, d) * (0.4 + vLight * 0.6));
  }
`;

const load = (src: string, inkIsDark: boolean) =>
  new Promise<Float32Array>((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return reject(new Error("No 2D canvas"));
      ctx.drawImage(image, 0, 0);
      resolve(sampleDots(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, COUNT, inkIsDark));
    };
    image.onerror = () => reject(new Error(`Could not load ${src}`));
    image.src = src;
  });

/** Themes are written in CSS, so the browser turns the colour into numbers for the shader. */
const readColor = (name: string) => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name);
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return new THREE.Color(r / 255, g / 255, b / 255);
};

/** Starts the next move from where the dots are now. Mirrors the path in VERTEX. */
function catchUp(g: THREE.BufferGeometry, time: number) {
  const from = g.attributes.aFrom.array as Float32Array;
  const to = g.attributes.aTo.array as Float32Array;
  const seeds = g.attributes.aSeed.array as Float32Array;
  if (time >= 1) {
    from.set(to);
    return;
  }
  for (let i = 0; i < COUNT; i++) {
    const seed = seeds[i];
    const c = Math.min(Math.max(time * 1.6 - seed * 0.6, 0), 1);
    const t = c * c * (3 - 2 * c);
    const loose = 0.28 * Math.sin(t * Math.PI);
    const mix = (k: number) => from[i * 3 + k] + (to[i * 3 + k] - from[i * 3 + k]) * t;
    const [x, y, z] = [mix(0), mix(1), mix(2)];
    from[i * 3] = x + loose * Math.sin(seed * 71 + y * 3);
    from[i * 3 + 1] = y + loose * Math.cos(seed * 53 + x * 3);
    from[i * 3 + 2] = z;
  }
}

type Props = { shape: Shape; theme: ThemeId; light: boolean; still: boolean };

function Cloud({ shape, theme, light, still }: Props) {
  const colors = useRef<{ dots: THREE.Color; accent: THREE.Color }>(null);
  const points = useRef<THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>>(null!);
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);
  const invalidate = useThree((s) => s.invalidate);

  const { geometry, uniforms } = useMemo(() => {
    const random = mulberry32(3);
    const scatter = new Float32Array(COUNT * 3).map((_, i) => (i % 3 === 2 ? 0.25 : (random() - 0.5) * 2.6));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
    g.setAttribute("aFrom", new THREE.BufferAttribute(scatter, 3));
    g.setAttribute("aTo", new THREE.BufferAttribute(scatter.slice(), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(new Float32Array(COUNT).map(random), 1));
    return {
      geometry: g,
      uniforms: {
        uTime: { value: 1 },
        uFlow: { value: 0 },
        uScale: { value: 1 },
        uDot: { value: 2 },
        uPointer: { value: new THREE.Vector2(9, 9) },
        uColor: { value: new THREE.Color(1, 1, 1) },
        uAccent: { value: new THREE.Color(1, 1, 1) },
      },
    };
  }, []);

  useEffect(() => {
    const next = { dots: readColor("--fg"), accent: readColor("--accent") };
    if (!colors.current || still) {
      const u = points.current.material.uniforms;
      u.uColor.value.copy(next.dots);
      u.uAccent.value.copy(next.accent);
    }
    colors.current = next;
    invalidate();
  }, [theme, still, invalidate]);

  useEffect(() => {
    let current = true;
    const dotsFor = isPicture(shape) ? load(shape, light) : Promise.resolve(drawShape(shape, COUNT));
    dotsFor.then(
      (dots) => {
        if (!current) return;
        const { geometry: g, material: m } = points.current;
        catchUp(g, m.uniforms.uTime.value);
        (g.attributes.aTo.array as Float32Array).set(dots);
        g.attributes.aFrom.needsUpdate = true;
        g.attributes.aTo.needsUpdate = true;
        m.uniforms.uTime.value = still ? 1 : 0;
        invalidate();
      },
      (error) => console.warn(error),
    );
    return () => {
      current = false;
    };
  }, [shape, light, still, invalidate]);

  useFrame(({ pointer }, delta) => {
    const u = points.current.material.uniforms;
    const dt = Math.min(delta, 0.05);
    const scale = (Math.min(size.height, size.width * 1.2) / 2) * 0.96;
    u.uScale.value = scale;
    u.uDot.value = Math.max(1.6, scale / 150) * dpr;
    if (still) return;
    if (colors.current) {
      u.uColor.value.lerp(colors.current.dots, 1 - Math.exp(-dt * 6));
      u.uAccent.value.lerp(colors.current.accent, 1 - Math.exp(-dt * 6));
    }
    u.uTime.value = Math.min(1, u.uTime.value + dt / SECONDS);
    u.uFlow.value += dt;
    const x = (pointer.x * size.width) / 2 / scale;
    const y = (pointer.y * size.height) / 2 / scale;
    u.uPointer.value.lerp({ x, y }, 1 - Math.exp(-dt * 12));
  });

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <shaderMaterial args={[{ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT }]} transparent depthTest={false} />
    </points>
  );
}

export default function DotsScene({ onReady, ...props }: Props & { onReady: () => void }) {
  // react-use-measure drops its only size report if it lands before its effects run, leaving the canvas unmounted.
  useEffect(() => {
    window.dispatchEvent(new Event("resize"));
  }, []);
  return (
    <Canvas
      orthographic
      dpr={[1, 2]}
      frameloop={props.still ? "demand" : "always"}
      camera={{ position: [0, 0, 10], zoom: 1 }}
      gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
      onCreated={({ pointer }) => {
        pointer.set(9, 9);
        onReady();
      }}
      style={{ touchAction: "pan-y" }}
    >
      <Cloud {...props} />
    </Canvas>
  );
}
