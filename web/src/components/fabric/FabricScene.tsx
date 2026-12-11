/**
 * The 3D fabric (techspec § Component Overview): loaded with React.lazy only on this page and only
 * when WebGL is available and reduced motion is off (P-6). Heights and colors come from
 * scenarios/fabric/view (buildMesh → web/src/physics); this file only draws them.
 */
import { AdaptiveDpr, OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { Canvas, type ThreeEvent, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Body } from "../../physics";
import { schwarzschildRadius } from "../../physics";
import { rampPosition, rampRgb } from "../../scenarios/fabric/color";
import { type Mesh, buildMesh, depthAt } from "../../scenarios/fabric/view";

/** Mesh resolutions, highest first; PerformanceMonitor steps down when frames drop. */
export const RESOLUTIONS = [128, 64, 32] as const;
const WIRE_SEGMENTS = 32;
const BEND_SECONDS = 0.8;

export interface SceneProps {
  body: Body;
  extent: number;
  exaggeration: number;
  range: { min: number; max: number };
  probe: { r: number; angle: number };
  onProbe: (r: number, angle: number) => void;
  label: string;
  onReady?: () => void;
}

/** Triangle indices for a (segments + 1)² vertex grid. */
function gridIndex(segments: number): THREE.BufferAttribute {
  const n = segments + 1;
  const index = new Uint32Array(segments * segments * 6);
  let k = 0;
  for (let j = 0; j < segments; j++) {
    for (let i = 0; i < segments; i++) {
      const a = j * n + i;
      const b = a + 1;
      const c = a + n;
      const d = c + 1;
      index.set([a, c, b, b, c, d], k);
      k += 6;
    }
  }
  return new THREE.BufferAttribute(index, 1);
}

function colorsFor(mesh: Mesh, range: { min: number; max: number }, out: Float32Array): Float32Array {
  for (let i = 0; i < mesh.logDeficit.length; i++) {
    const [r, g, b] = mesh.inHorizon[i] ? [0, 0, 0] : rampRgb(rampPosition(mesh.logDeficit[i] as number, range.min, range.max));
    out[3 * i] = r;
    out[3 * i + 1] = g;
    out[3 * i + 2] = b;
  }
  return out;
}

/** The well surface (vertex colors) and a coarser wire grid on top; bends in on object change. */
function Well({
  body,
  extent,
  exaggeration,
  range,
  segments,
  onProbe,
}: Omit<SceneProps, "probe" | "label" | "onReady"> & { segments: number }) {
  const surface = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setIndex(gridIndex(segments));
    return g;
  }, [segments]);
  const wire = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setIndex(gridIndex(WIRE_SEGMENTS));
    return g;
  }, []);
  const cache = useRef<{ surface?: Mesh; wire?: Mesh }>({});
  const target = useRef<{ surface: Float32Array; wire: Float32Array } | null>(null);
  const bend = useRef(1);

  useEffect(() => {
    const s = buildMesh(body, extent, exaggeration, segments, cache.current.surface);
    const w = buildMesh(body, extent, exaggeration, WIRE_SEGMENTS, cache.current.wire);
    cache.current = { surface: s, wire: w };
    // Keep the bent-in shape as the animation's target, reusing the buffers between rebuilds.
    const keep = (prev: Float32Array | undefined, next: Float32Array) => {
      const buf = prev && prev.length === next.length ? prev : new Float32Array(next.length);
      buf.set(next);
      return buf;
    };
    target.current = { surface: keep(target.current?.surface, s.positions), wire: keep(target.current?.wire, w.positions) };
    surface.setAttribute("position", new THREE.BufferAttribute(s.positions, 3));
    const colors = surface.getAttribute("color") as THREE.BufferAttribute | undefined;
    const buffer = colors && colors.count === s.logDeficit.length ? (colors.array as Float32Array) : new Float32Array(s.logDeficit.length * 3);
    surface.setAttribute("color", new THREE.BufferAttribute(colorsFor(s, range, buffer), 3));
    wire.setAttribute("position", new THREE.BufferAttribute(w.positions, 3));
    surface.computeVertexNormals();
    surface.computeBoundingSphere();
    wire.computeBoundingSphere();
  }, [body, extent, exaggeration, segments, range, surface, wire]);

  // A new object (not a slider tweak of the same one) bends the grid in from flat.
  useEffect(() => {
    bend.current = 0;
  }, [body.mass]);

  useFrame((_, delta) => {
    const t = target.current;
    if (!t || bend.current >= 1) return;
    bend.current = Math.min(1, bend.current + delta / BEND_SECONDS);
    const ease = 1 - (1 - bend.current) ** 3;
    for (const [geometry, from] of [
      [surface, t.surface],
      [wire, t.wire],
    ] as const) {
      const pos = geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
      if (!pos) continue;
      const arr = pos.array as Float32Array;
      for (let i = 1; i < arr.length; i += 3) arr[i] = (from[i] as number) * ease;
      pos.needsUpdate = true;
    }
  });

  function probeAt(e: ThreeEvent<MouseEvent>) {
    if (e.delta > 6) return; // a rotate drag, not a tap
    e.stopPropagation();
    const r = Math.min(1, Math.hypot(e.point.x, e.point.z));
    onProbe(r, Math.atan2(e.point.z, e.point.x));
  }

  return (
    <group>
      <mesh geometry={surface} onClick={probeAt}>
        <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.85} metalness={0} />
      </mesh>
      <mesh geometry={wire} position={[0, 0.002, 0]}>
        <meshBasicMaterial wireframe color="#0f172a" transparent opacity={0.25} />
      </mesh>
    </group>
  );
}

function Horizon({ body, extent, exaggeration }: Pick<SceneProps, "body" | "extent" | "exaggeration">) {
  const rs = schwarzschildRadius(body.mass) / extent;
  const y = (-depthAt(0, body, extent) * 10 ** exaggeration) / extent;
  return (
    <mesh position={[0, y + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[rs * 0.97, rs * 1.03, 96]} />
      <meshBasicMaterial color="#ef4444" side={THREE.DoubleSide} />
    </mesh>
  );
}

function Probe({ body, extent, exaggeration, probe }: Pick<SceneProps, "body" | "extent" | "exaggeration" | "probe">) {
  const y = (-depthAt(probe.r * extent, body, extent) * 10 ** exaggeration) / extent;
  const x = probe.r * Math.cos(probe.angle);
  const z = probe.r * Math.sin(probe.angle);
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.03, 0]}>
        <sphereGeometry args={[0.03, 24, 16]} />
        <meshStandardMaterial color="#4f46e5" emissive="#4f46e5" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.004, 0.004, 0.34, 8]} />
        <meshBasicMaterial color="#4f46e5" />
      </mesh>
    </group>
  );
}

export default function FabricScene(props: SceneProps) {
  const [level, setLevel] = useState(0);
  const [ready, setReady] = useState(false);
  const segments = RESOLUTIONS[level] ?? 32;
  return (
    <div
      role="img"
      aria-label={props.label}
      className="aspect-square w-full touch-none sm:aspect-[4/3]"
      data-testid="scene"
      data-resolution={segments}
      data-ready={ready}
      data-horizon={(props.body.radius ?? null) === null}
    >
      <Canvas
        camera={{ position: [0, 1.55, 2.35], fov: 45, near: 0.01, far: 20 }}
        onCreated={() => {
          setReady(true);
          props.onReady?.();
        }}
        dpr={[1, 2]}
      >
        <PerformanceMonitor onDecline={() => setLevel((l) => Math.min(RESOLUTIONS.length - 1, l + 1))} />
        <AdaptiveDpr pixelated />
        <ambientLight intensity={0.9} />
        <directionalLight position={[1, 3, 2]} intensity={1.4} />
        <Well
          body={props.body}
          extent={props.extent}
          exaggeration={props.exaggeration}
          range={props.range}
          segments={segments}
          onProbe={props.onProbe}
        />
        {(props.body.radius ?? null) === null && (
          <Horizon body={props.body} extent={props.extent} exaggeration={props.exaggeration} />
        )}
        <Probe body={props.body} extent={props.extent} exaggeration={props.exaggeration} probe={props.probe} />
        <OrbitControls enablePan={false} minDistance={0.8} maxDistance={5} maxPolarAngle={Math.PI * 0.49} />
      </Canvas>
    </div>
  );
}
