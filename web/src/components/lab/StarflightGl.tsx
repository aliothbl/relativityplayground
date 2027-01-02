/**
 * The star field of lab module 6 on the GPU (SPEC lab-starflight). One vertex shader does for each
 * star what `seeStar` and `drawStars` do on the CPU (src/lab/starflight/scene.ts): change both
 * together; the e2e test `starflight-renderer` compares the two pictures. Its own chunk, with three.
 */
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { GLOWS, TABLE } from "../../lab/starflight/light";
import { type Catalogue, DOT, HALF_VIEW, type View } from "../../lab/starflight/scene";
import { lorentzFactor } from "../../physics";

/** A number as a GLSL float. */
const f = (x: number) => (Number.isInteger(x) ? `${x}.0` : String(x));

const VERTEX = /* glsl */ `
uniform float uBeta, uGap, uGamma, uFlown, uRatio;
uniform vec2 uLook; // sine and cosine of the view direction
uniform bool uAberration, uDoppler, uBeaming;
uniform sampler2D uGlows; // rgb and log10 of the visible share, by log10 of the temperature
attribute float kelvin, mag;
varying vec4 vColor;

float log10(float x) { return log(x) * ${f(Math.LOG10E)}; }

vec4 glow(float t) {
  float i = clamp((log10(t) - ${f(TABLE.from)}) / ${f(TABLE.to - TABLE.from)}, 0.0, 1.0) * ${f(TABLE.size - 1)};
  int a = int(floor(i));
  int b = int(ceil(i));
  return mix(texelFetch(uGlows, ivec2(a, 0), 0), texelFetch(uGlows, ivec2(b, 0), 0), i - floor(i));
}

void main() {
  vec3 rel = position - vec3(0.0, 0.0, uFlown);
  float dist = length(rel);
  vec3 d = rel / dist;
  // 1 + cos without losing digits when the star is almost straight behind.
  float onePlusCos = d.z < 0.0 ? dot(d.xy, d.xy) / (1.0 - d.z) : 1.0 + d.z;
  float shift = uGamma * (uGap + uBeta * onePlusCos);
  if (uAberration) d = normalize(vec3(d.xy / shift, (d.z + uBeta) / (uGap + uBeta * onePlusCos)));

  float t = kelvin * (uDoppler ? shift : 1.0);
  vec4 light = glow(t);
  float m = mag + 5.0 * log10(dist / length(position));
  if (uBeaming) m -= 5.0 * log10(shift);
  if (uDoppler) m -= 2.5 * (light.a - glow(kelvin).a);

  float alpha = clamp(1.0 - (m - ${f(DOT.full)}) * ${f(DOT.fade)}, 0.0, 1.0);
  float depth = d.x * uLook.x + d.z * uLook.y;
  if (depth < 0.01 || alpha < ${f(DOT.min)}) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    return;
  }
  vec2 at = vec2(d.x * uLook.y - d.z * uLook.x, d.y) / depth / ${f(HALF_VIEW)};
  gl_Position = vec4(at, 0.0, 1.0);
  gl_PointSize = uRatio * min(${f(DOT.size)} + ${f(DOT.perMag)} * max(${f(DOT.faintest)} - m, 0.0), ${f(DOT.max)});
  vColor = vec4(light.rgb, alpha);
}`;

const FRAGMENT = /* glsl */ `
varying vec4 vColor;
void main() {
  if (length(gl_PointCoord - 0.5) > 0.5) discard;
  gl_FragColor = vColor;
}`;

function Stars({
  cat,
  view,
  count,
  onLost,
}: {
  cat: Catalogue;
  view: View;
  count: number;
  onLost: () => void;
}) {
  const { gl, invalidate, viewport } = useThree();

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(cat.at, 3));
    g.setAttribute("kelvin", new THREE.BufferAttribute(cat.kelvin, 1));
    g.setAttribute("mag", new THREE.BufferAttribute(cat.mag, 1));
    return g;
  }, [cat]);
  const material = useMemo(() => {
    const table = new Float32Array(
      GLOWS.flatMap(({ rgb, share }) => [...rgb.map((v) => v / 255), share]),
    );
    const glows = new THREE.DataTexture(
      table,
      TABLE.size,
      1,
      THREE.RGBAFormat,
      THREE.FloatType,
    );
    glows.needsUpdate = true;
    return new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uBeta: { value: 0 },
        uGap: { value: 1 },
        uGamma: { value: 1 },
        uFlown: { value: 0 },
        uRatio: { value: 1 },
        uLook: { value: new THREE.Vector2(0, 1) },
        uAberration: { value: true },
        uDoppler: { value: true },
        uBeaming: { value: true },
        uGlows: { value: glows },
      },
    });
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(
    () => () => {
      (material.uniforms["uGlows"]!.value as THREE.Texture).dispose();
      material.dispose();
    },
    [material],
  );

  useLayoutEffect(() => {
    const u = material.uniforms;
    u["uBeta"]!.value = 1 - view.gap;
    u["uGap"]!.value = view.gap;
    u["uGamma"]!.value = lorentzFactor({ gap: view.gap });
    u["uFlown"]!.value = view.flown;
    u["uRatio"]!.value = viewport.dpr;
    (u["uLook"]!.value as THREE.Vector2).set(
      Math.sin(view.look),
      Math.cos(view.look),
    );
    u["uAberration"]!.value = view.ab;
    u["uDoppler"]!.value = view.dp;
    u["uBeaming"]!.value = view.bm;
    geometry.setDrawRange(0, count);
    invalidate();
  }, [view, count, geometry, material, viewport.dpr, invalidate]);

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [gl, onLost]);

  return (
    <points geometry={geometry} material={material} frustumCulled={false} />
  );
}

/** Draws only when the view changes; the page's simulation clock sets the pace. */
export default function StarflightGl(props: {
  cat: Catalogue;
  view: View;
  count: number;
  /** The GPU dropped the context: the island goes back to Canvas 2D. */
  onLost: () => void;
}) {
  return (
    <Canvas frameloop="demand" dpr={[1, 2]} gl={{ antialias: false }} aria-hidden>
      <Stars {...props} />
    </Canvas>
  );
}
