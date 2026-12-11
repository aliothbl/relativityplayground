/**
 * The 3D fabric (techspec § Component Overview): loaded with React.lazy only on this page and only
 * when WebGL is available and reduced motion is off (P-6). Heights and colors come from
 * scenarios/fabric/view (buildMesh → web/src/physics); this file only draws them.
 *
 * GPU memory: the typed arrays from buildMesh are reused between updates, so each attribute is
 * created once per geometry and later updates only flag `needsUpdate` (a replaced BufferAttribute's
 * GL buffer is never freed by three). Geometries are disposed when replaced or unmounted.
 */
import { OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { Canvas, type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { type MutableRefObject, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Body } from "../../physics";
import { schwarzschildRadius } from "../../physics";
import {
  type AnalogyObject,
  type Sheet,
  analogyFrame,
  ballRadius,
  buildSheet,
  depthAt as sheetDepth,
  moveObject,
} from "../../scenarios/fabric/analogy";
import { rampPosition, rampRgbInto } from "../../scenarios/fabric/color";
import { type Mesh, buildMesh, depthAt } from "../../scenarios/fabric/view";

/**
 * Quality steps, best first: mesh segments and a scale on the device pixel ratio (fill rate is
 * usually the phone's bottleneck). PerformanceMonitor moves down on slow frames and back up on
 * fast ones; only real level changes count toward MAX_QUALITY_CHANGES, so a healthy screen keeps
 * the monitor alive (drei's own `flipflops` also counts no-op inclines at the top level).
 */
export const QUALITY = [
  { segments: 128, dpr: 1 },
  { segments: 128, dpr: 0.75 },
  { segments: 64, dpr: 0.75 },
  { segments: 64, dpr: 0.5 },
  { segments: 32, dpr: 0.5 },
] as const;
const LOWEST = QUALITY.length - 1;
/** After this many real quality changes the level stays put (stops oscillation). */
const MAX_QUALITY_CHANGES = 6;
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
  /** "analogy" draws the rubber sheet with draggable objects instead of the real shape. */
  mode: "real" | "analogy";
  analogy: readonly AnalogyObject[];
  onAnalogy: (objects: AnalogyObject[]) => void;
}

/** Bend-in progress 0 → 1 shared by the well and the markers on it. */
type Bend = MutableRefObject<number>;
const eased = (b: number): number => 1 - (1 - b) ** 3;

/** Triangle indices for a (segments + 1)² vertex grid. */
function gridTriangles(segments: number): THREE.BufferAttribute {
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

/** Line indices for the square fabric grid: horizontal and vertical edges, no diagonals. */
function gridLines(segments: number): THREE.BufferAttribute {
  const n = segments + 1;
  const index = new Uint32Array(segments * n * 4);
  let k = 0;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < segments; i++) {
      index[k++] = j * n + i;
      index[k++] = j * n + i + 1;
      index[k++] = i * n + j;
      index[k++] = (i + 1) * n + j;
    }
  }
  return new THREE.BufferAttribute(index, 1);
}

/** Point `name` at `array`: a new attribute only the first time, afterwards an in-place upload. */
function writeAttribute(g: THREE.BufferGeometry, name: string, array: Float32Array): void {
  const prev = g.getAttribute(name) as THREE.BufferAttribute | undefined;
  if (prev?.array === array) {
    prev.needsUpdate = true;
    return;
  }
  g.setAttribute(name, new THREE.BufferAttribute(array, 3));
}

function colorsInto(mesh: Mesh, range: { min: number; max: number }, out: Float32Array): Float32Array {
  for (let i = 0; i < mesh.logDeficit.length; i++) {
    if (mesh.inHorizon[i]) out.fill(0, 3 * i, 3 * i + 3);
    else rampRgbInto(rampPosition(mesh.logDeficit[i] as number, range.min, range.max), out, 3 * i);
  }
  return out;
}

/** The well surface (vertex colors) and the square wire grid on top; bends in on object change. */
function Well({
  body,
  extent,
  exaggeration,
  range,
  segments,
  bend,
  onProbe,
  onDrawn,
}: Pick<SceneProps, "body" | "extent" | "exaggeration" | "range" | "onProbe"> & {
  segments: number;
  bend: Bend;
  onDrawn: () => void;
}) {
  const surface = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setIndex(gridTriangles(segments));
    return g;
  }, [segments]);
  const wire = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setIndex(gridLines(WIRE_SEGMENTS));
    return g;
  }, []);
  useEffect(() => () => surface.dispose(), [surface]);
  useEffect(() => () => wire.dispose(), [wire]);

  const cache = useRef<{ surface?: Mesh; wire?: Mesh; colors?: Float32Array }>({});
  const target = useRef<{ surface: Float32Array; wire: Float32Array } | null>(null);
  const drawn = useRef(false);

  // Positions: depend on the exaggeration; colors (below) do not.
  useEffect(() => {
    const s = buildMesh(body, extent, exaggeration, segments, cache.current.surface);
    const w = buildMesh(body, extent, exaggeration, WIRE_SEGMENTS, cache.current.wire);
    cache.current = { ...cache.current, surface: s, wire: w };
    // Keep the final shape as the bend-in target, reusing the buffers between rebuilds.
    const keep = (prev: Float32Array | undefined, next: Float32Array) => {
      const buf = prev && prev.length === next.length ? prev : new Float32Array(next.length);
      buf.set(next);
      return buf;
    };
    target.current = {
      surface: keep(target.current?.surface, s.positions),
      wire: keep(target.current?.wire, w.positions),
    };
    if (bend.current < 1) {
      const e = eased(bend.current);
      for (const arr of [s.positions, w.positions])
        for (let i = 1; i < arr.length; i += 3) arr[i] = (arr[i] as number) * e;
    }
    writeAttribute(surface, "position", s.positions);
    writeAttribute(wire, "position", w.positions);
    surface.computeVertexNormals();
    surface.computeBoundingSphere();
    wire.computeBoundingSphere();
  }, [body, extent, exaggeration, segments, surface, wire, bend]);

  useEffect(() => {
    const s = cache.current.surface;
    if (!s) return;
    const prev = cache.current.colors;
    const out = prev && prev.length === s.logDeficit.length * 3 ? prev : new Float32Array(s.logDeficit.length * 3);
    cache.current.colors = out;
    writeAttribute(surface, "color", colorsInto(s, range, out));
  }, [body, extent, segments, range, surface]);

  // A new object (not a slider tweak of the same one) bends the grid in from flat.
  useEffect(() => {
    bend.current = 0;
  }, [body.mass, bend]);

  useFrame((_, delta) => {
    if (!drawn.current && surface.getAttribute("position") && surface.getAttribute("color")) {
      drawn.current = true;
      onDrawn();
    }
    const t = target.current;
    if (!t || bend.current >= 1) return;
    bend.current = Math.min(1, bend.current + delta / BEND_SECONDS);
    const ease = eased(bend.current);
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
    surface.computeVertexNormals();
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
      <lineSegments geometry={wire} position={[0, 0.002, 0]}>
        <lineBasicMaterial color="#0f172a" transparent opacity={0.3} />
      </lineSegments>
    </group>
  );
}

/** A marker at depth `y` on the well; it rides the bend-in instead of floating below the sheet. */
function OnWell({
  y,
  bend,
  x = 0,
  z = 0,
  children,
}: {
  y: number;
  bend: Bend;
  x?: number;
  z?: number;
  children: ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (group.current) group.current.position.y = y * eased(bend.current);
  });
  return (
    <group ref={group} position={[x, y * eased(bend.current), z]}>
      {children}
    </group>
  );
}

const wellY = (r: number, body: Body, extent: number, exaggeration: number): number =>
  (-depthAt(r, body, extent) * 10 ** exaggeration) / extent;

/** A ring at radius `r` (meters) on the well: the event horizon, or a star's surface. */
function Ring({
  r,
  color,
  body,
  extent,
  exaggeration,
  bend,
  onMount,
}: Pick<SceneProps, "body" | "extent" | "exaggeration"> & {
  r: number;
  color: string;
  bend: Bend;
  onMount?: (on: boolean) => void;
}) {
  useEffect(() => {
    onMount?.(true);
    return () => onMount?.(false);
  }, [onMount]);
  const x = r / extent;
  return (
    <OnWell y={wellY(r, body, extent, exaggeration) + 0.004} bend={bend}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[x - 0.007, x + 0.007, 96]} />
        <meshBasicMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
    </OnWell>
  );
}

function Probe({
  body,
  extent,
  exaggeration,
  probe,
  bend,
}: Pick<SceneProps, "body" | "extent" | "exaggeration" | "probe"> & {
  bend: Bend;
}) {
  return (
    <OnWell
      y={wellY(probe.r * extent, body, extent, exaggeration)}
      x={probe.r * Math.cos(probe.angle)}
      z={probe.r * Math.sin(probe.angle)}
      bend={bend}
    >
      <mesh position={[0, 0.03, 0]}>
        <sphereGeometry args={[0.03, 24, 16]} />
        <meshStandardMaterial color="#4f46e5" emissive="#4f46e5" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.004, 0.004, 0.34, 8]} />
        <meshBasicMaterial color="#4f46e5" />
      </mesh>
    </OnWell>
  );
}

/** Neutral rubber color by depth: flat light slate → deep dark slate (no clock-rate meaning). */
function sheetColorsInto(sheet: Sheet, out: Float32Array): Float32Array {
  for (let i = 0; i < sheet.depth.length; i++) {
    const t = Math.min(1, sheet.depth[i] as number);
    out[3 * i] = 0.8 + (0.12 - 0.8) * t;
    out[3 * i + 1] = 0.84 + (0.16 - 0.84) * t;
    out[3 * i + 2] = 0.88 + (0.32 - 0.88) * t;
  }
  return out;
}

/** The Analogy rubber sheet: same buffer discipline as Well (in-place uploads, disposal). */
function AnalogySheet({
  objects,
  segments,
  onDrawn,
}: {
  objects: readonly AnalogyObject[];
  segments: number;
  onDrawn: () => void;
}) {
  const surface = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setIndex(gridTriangles(segments));
    return g;
  }, [segments]);
  const wire = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setIndex(gridLines(WIRE_SEGMENTS));
    return g;
  }, []);
  useEffect(() => () => surface.dispose(), [surface]);
  useEffect(() => () => wire.dispose(), [wire]);
  const cache = useRef<{
    surface?: Sheet;
    wire?: Sheet;
    colors?: Float32Array;
  }>({});
  const drawn = useRef(false);

  useEffect(() => {
    const s = buildSheet(objects, segments, cache.current.surface);
    const w = buildSheet(objects, WIRE_SEGMENTS, cache.current.wire);
    const prev = cache.current.colors;
    const colors = prev && prev.length === s.depth.length * 3 ? prev : new Float32Array(s.depth.length * 3);
    cache.current = { surface: s, wire: w, colors };
    writeAttribute(surface, "position", s.positions);
    writeAttribute(surface, "color", sheetColorsInto(s, colors));
    writeAttribute(wire, "position", w.positions);
    surface.computeVertexNormals();
    surface.computeBoundingSphere();
    wire.computeBoundingSphere();
  }, [objects, segments, surface, wire]);

  useFrame(() => {
    if (!drawn.current && surface.getAttribute("position")) {
      drawn.current = true;
      onDrawn();
    }
  });

  return (
    <group>
      <mesh geometry={surface}>
        <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.9} metalness={0} />
      </mesh>
      <lineSegments geometry={wire} position={[0, 0.002, 0]}>
        <lineBasicMaterial color="#0f172a" transparent opacity={0.3} />
      </lineSegments>
    </group>
  );
}

/** The analogy's objects as balls resting in their wells; drag one to move it across the sheet. */
function Balls({
  objects,
  onChange,
  dragging,
  setDragging,
  handles,
  labels,
}: {
  objects: readonly AnalogyObject[];
  onChange: (objects: AnalogyObject[]) => void;
  dragging: number | null;
  setDragging: (i: number | null) => void;
  handles: MutableRefObject<HTMLDivElement | null>;
  /** DOM number labels over the canvas (one per object), positioned here every frame. */
  labels: MutableRefObject<Array<HTMLSpanElement | null>>;
}) {
  const frame = analogyFrame(objects);
  const { camera, size } = useThree();
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const screen = useMemo(() => new THREE.Vector3(), []);
  // World position: plane (x, y) → three (x, height, z = y); `h` is the sheet's height under the ball.
  const placed = objects.map((o) => ({
    ...o,
    r: ballRadius(o.weight),
    h: -sheetDepth(o.x, o.y, objects, frame),
  }));

  // Screen positions (CSS px in the canvas): the balls' tops for tests, and the number labels above them.
  useFrame(() => {
    const toScreen = (x: number, y: number, z: number): [number, number] => {
      screen.set(x, y, z).project(camera);
      return [((screen.x + 1) / 2) * size.width, ((1 - screen.y) / 2) * size.height];
    };
    const text = placed
      .map((b) =>
        toScreen(b.x, b.h + b.r, b.y)
          .map(Math.round)
          .join(","),
      )
      .join(";");
    const el = handles.current;
    if (el && el.dataset["handles"] !== text) el.dataset["handles"] = text;
    // A fixed world point (the plane's centre): it moves on screen only if the camera moves.
    const anchor = toScreen(0, 0, 0).map(Math.round).join(",");
    if (el && el.dataset["anchor"] !== anchor) el.dataset["anchor"] = anchor;
    placed.forEach((b, i) => {
      const label = labels.current[i];
      if (!label) return;
      const [x, y] = toScreen(b.x, b.h + 2 * b.r + 0.05, b.y);
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
    });
  });

  return (
    <group>
      {placed.map((b, i) => (
        <mesh
          key={i}
          position={[b.x, b.h + b.r, b.y]}
          onPointerDown={(e) => {
            e.stopPropagation();
            (e.target as Element).setPointerCapture(e.pointerId);
            setDragging(i);
          }}
          onPointerMove={(e) => {
            if (dragging !== i) return;
            e.stopPropagation();
            plane.constant = -b.h; // the sheet's level under the ball
            if (e.ray.intersectPlane(plane, hit)) onChange(moveObject(objects, i, hit.x, hit.z));
          }}
          onPointerUp={(e) => {
            (e.target as Element).releasePointerCapture(e.pointerId);
            setDragging(null);
          }}
          // A cancelled touch (e.g. a second finger starting a pinch) must end the drag, or the
          // camera would stay locked.
          onPointerCancel={() => setDragging(null)}
          onLostPointerCapture={() => setDragging(null)}
        >
          <sphereGeometry args={[b.r, 32, 16]} />
          <meshStandardMaterial color="#4f46e5" emissive="#4f46e5" emissiveIntensity={0.25} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

export default function FabricScene(props: SceneProps) {
  const [level, setLevel] = useState(0);
  const changes = useRef(0);
  const step = (by: 1 | -1) =>
    setLevel((l) => {
      const next = Math.min(LOWEST, Math.max(0, l + by));
      if (next === l || changes.current >= MAX_QUALITY_CHANGES) return l;
      changes.current++;
      return next;
    });
  const [ready, setReady] = useState(false);
  const [horizon, setHorizon] = useState(false);
  const bend = useRef(1);
  const quality = QUALITY[Math.min(level, LOWEST)] ?? QUALITY[0];
  const deviceDpr = Math.min(2, typeof window === "undefined" ? 1 : window.devicePixelRatio || 1);
  const dpr = Math.max(1, deviceDpr * quality.dpr);
  const [dragging, setDragging] = useState<number | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  const labels = useRef<Array<HTMLSpanElement | null>>([]);
  const { body, extent, exaggeration } = props;
  const analogy = props.mode === "analogy";
  // "Ready" means this mode has drawn: re-armed when the view switches (the new sheet reports back).
  useEffect(() => {
    setReady(false);
    setDragging(null);
  }, [props.mode]);
  return (
    <div
      ref={root}
      role="img"
      aria-label={props.label}
      data-testid="scene"
      data-resolution={quality.segments}
      data-dpr={dpr}
      data-ready={ready}
      data-horizon={horizon && !analogy}
      data-mode={props.mode}
      className="relative aspect-square w-full touch-none sm:aspect-[4/3]"
    >
      <Canvas camera={{ position: [0, 1.55, 2.35], fov: 45, near: 0.01, far: 20 }} dpr={dpr}>
        <PerformanceMonitor onDecline={() => step(1)} onIncline={() => step(-1)} />
        <ambientLight intensity={0.9} />
        <directionalLight position={[1, 3, 2]} intensity={1.4} />
        {analogy ? (
          <>
            <AnalogySheet objects={props.analogy} segments={quality.segments} onDrawn={() => setReady(true)} />
            <Balls
              objects={props.analogy}
              onChange={props.onAnalogy}
              dragging={dragging}
              setDragging={setDragging}
              handles={root}
              labels={labels}
            />
          </>
        ) : (
          <>
            <Well
              body={body}
              extent={extent}
              exaggeration={exaggeration}
              range={props.range}
              segments={quality.segments}
              bend={bend}
              onProbe={props.onProbe}
              onDrawn={() => setReady(true)}
            />
            {body.radius == null ? (
              <Ring
                key="horizon"
                r={schwarzschildRadius(body.mass)}
                color="#ef4444"
                body={body}
                extent={extent}
                exaggeration={exaggeration}
                bend={bend}
                onMount={setHorizon}
              />
            ) : (
              <Ring
                key="surface"
                r={body.radius}
                color="#f8fafc"
                body={body}
                extent={extent}
                exaggeration={exaggeration}
                bend={bend}
              />
            )}
            <Probe body={body} extent={extent} exaggeration={exaggeration} probe={props.probe} bend={bend} />
          </>
        )}
        <OrbitControls
          enabled={dragging === null}
          enablePan={false}
          minDistance={0.8}
          maxDistance={5}
          maxPolarAngle={Math.PI * 0.49}
        />
      </Canvas>
      {/* The same numbers as in the object list, so each ball can be found there. */}
      {analogy &&
        props.analogy.map((_, i) => (
          <span
            key={i}
            ref={(el) => {
              labels.current[i] = el;
            }}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 rounded-full bg-white/90 px-1.5 text-xs font-bold text-slate-900"
            data-testid={`scene-label-${i}`}
          >
            {i + 1}
          </span>
        ))}
    </div>
  );
}
