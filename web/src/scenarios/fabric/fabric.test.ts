import { describe, expect, it } from "vitest";
import {
  EARTH_MASS,
  EARTH_RADIUS,
  GRAVITATIONAL_CONSTANT,
  SPEED_OF_LIGHT,
  SUN_MASS,
  buchdahlRadius,
  clockRate,
  escapeSpeed,
  flammHeight,
  lightBending,
  schwarzschildRadius,
  secondsLostPerYear,
} from "../../physics";
import {
  DEFAULT_ANALOGY,
  K,
  LIMIT,
  MAX_OBJECTS,
  SOFTENING,
  addObject,
  analogyFrame,
  buildSheet,
  decodeAnalogy,
  depthAt as sheetDepth,
  encodeAnalogy,
  moveObject,
  potential,
  removeObject,
  setWeight,
} from "./analogy";
import {
  DEFAULT_LAUNCH,
  MAX_SPEED,
  VIEW,
  bentRay,
  captureImpact,
  decodeLaunch,
  distanceFromPosition,
  encodeLaunch,
  fallsIn,
  reaches,
  heading,
  impactParameter,
  lightPath,
  marblePath,
  positionFromDistance,
} from "./launch";
import { rampCss, rampGradient, rampPosition, rampRgb, rampRgbInto } from "./color";
import { formatDistance, formatFactor, formatRate, formatSpeed } from "./labels";
import { PRESETS, PRESET_IDS } from "./presets";
import { probeValues } from "./probe";
import {
  DEFAULT_STATE,
  type FabricState,
  decodeState,
  encodeState,
  isValidMass,
  objectMass,
  objectRadiusKm,
  stateForPreset,
} from "./state";
import {
  autoExaggeration,
  bodyOf,
  buildMesh,
  colorRange,
  collapsePosition,
  crossSection,
  depthAt,
  effectiveExaggeration,
  isCollapsed,
  maxExaggeration,
  positionFromRadius,
  radiusFromPosition,
  viewExtent,
} from "./view";

const roundTrip = (s: FabricState) => decodeState(encodeState(s));

describe("presets", () => {
  it("has the five objects of the source spec with valid bodies", () => {
    expect(PRESET_IDS).toEqual(["earth", "sun", "white-dwarf", "neutron-star", "black-hole"]);
    for (const id of PRESET_IDS) {
      const body = bodyOf(stateForPreset(id));
      expect(body.mass).toBe(PRESETS[id].mass);
      expect(body.radius === null).toBe(id === "black-hole");
    }
    expect(PRESETS.earth).toEqual({ mass: EARTH_MASS, radiusKm: EARTH_RADIUS / 1000 });
  });
});

describe("URL state", () => {
  it("round-trips presets, compression, custom objects, exaggeration and probe", () => {
    const states: FabricState[] = [
      DEFAULT_STATE,
      stateForPreset("black-hole"),
      { ...stateForPreset("sun"), radiusKm: 12.5, exaggeration: 3, probe: { r: 0.25, angle: 1 } },
      { ...stateForPreset("neutron-star"), radiusKm: null },
      {
        object: { kind: "custom", mass: 2.5, massUnit: "sun", radiusKm: 30 },
        radiusKm: 20,
        exaggeration: null,
        probe: { r: 0.9, angle: -2 },
        view: "real",
        analogy: DEFAULT_ANALOGY,
        launch: { kind: "marble", d: 0.25, f: 1.3 },
      },
      {
        object: { kind: "custom", mass: 4e6, massUnit: "sun", radiusKm: null },
        radiusKm: null,
        exaggeration: 0,
        probe: { r: 0, angle: 0 },
        view: "analogy",
        analogy: [{ weight: 2, x: 0.9, y: -0.9 }],
        launch: { kind: "light", d: 1, f: 1 },
      },
      { ...stateForPreset("sun"), view: "analogy" },
      {
        ...DEFAULT_STATE,
        analogy: [
          { weight: 1, x: 0, y: 0 },
          { weight: 3, x: -0.12, y: 0.5 },
          { weight: 2, x: 0.33, y: -0.07 },
        ],
      },
    ];
    for (const s of states) expect(roundTrip(s)).toEqual(s);
  });

  it("keeps preset URLs short", () => {
    expect(encodeState(DEFAULT_STATE).toString()).toBe("v=1&o=earth&p=0.5&pa=0.7853981633974483");
  });

  it("falls back per field on bad input", () => {
    const s = decodeState(new URLSearchParams("v=1&o=pluto&rk=-3&x=99&p=7&pa=nan"));
    expect(s).toEqual(DEFAULT_STATE);
    const grow = decodeState(new URLSearchParams("v=1&o=sun&rk=1e9"));
    expect(grow.radiusKm).toBe(PRESETS.sun.radiusKm); // compressing only shrinks
    const badCustom = decodeState(new URLSearchParams("v=1&o=custom&m=1&mu=earth&r0=0"));
    expect(badCustom.object).toEqual(DEFAULT_STATE.object);
    expect(decodeState(new URLSearchParams("v=2&o=sun"))).toEqual(DEFAULT_STATE);
    // A broken custom object falls back to Earth at Earth's own radius, not the stray rk.
    expect(decodeState(new URLSearchParams("v=1&o=custom&m=x&rk=12")).radiusKm).toBe(PRESETS.earth.radiusKm);
  });

  it("bounds custom masses", () => {
    expect(isValidMass(1, "earth")).toBe(true);
    expect(isValidMass(1e-10, "earth")).toBe(false);
    expect(isValidMass(1e12, "sun")).toBe(false);
    expect(objectMass({ kind: "custom", mass: 2, massUnit: "sun", radiusKm: 1 })).toBe(2 * SUN_MASS);
    expect(objectRadiusKm({ kind: "preset", id: "black-hole" })).toBeNull();
  });
});

describe("collapse and framing", () => {
  it("collapses at and below 9/8 r_s, never draws a static star inside it", () => {
    const sun = stateForPreset("sun");
    const limitKm = buchdahlRadius(SUN_MASS) / 1000;
    expect(bodyOf({ ...sun, radiusKm: limitKm * 1.0001 }).radius).not.toBeNull();
    expect(bodyOf({ ...sun, radiusKm: limitKm }).radius).toBeNull();
    expect(isCollapsed({ ...sun, radiusKm: limitKm })).toBe(true);
    expect(isCollapsed(stateForPreset("black-hole"))).toBe(false);
  });

  it("frames 4 × max(R, 9/8 r_s), continuous through the collapse", () => {
    const sun = stateForPreset("sun");
    const limitKm = buchdahlRadius(SUN_MASS) / 1000;
    const before = viewExtent(bodyOf({ ...sun, radiusKm: limitKm * (1 + 1e-12) }));
    const after = viewExtent(bodyOf({ ...sun, radiusKm: limitKm }));
    expect(after / before).toBeCloseTo(1, 9);
    expect(viewExtent(bodyOf(DEFAULT_STATE))).toBe(4 * EARTH_RADIUS);
  });

  it("maps the compress slider log-linearly from the object's radius to r_s", () => {
    const top = PRESETS.sun.radiusKm!;
    const rsKm = schwarzschildRadius(SUN_MASS) / 1000;
    expect(radiusFromPosition(0, top, SUN_MASS)).toBeCloseTo(top, 6);
    expect(radiusFromPosition(1, top, SUN_MASS)).toBeCloseTo(rsKm, 9);
    expect(positionFromRadius(radiusFromPosition(0.3, top, SUN_MASS), top, SUN_MASS)).toBeCloseTo(0.3, 12);
    expect(positionFromRadius(null, top, SUN_MASS)).toBe(1);
    const c = collapsePosition(top, SUN_MASS);
    expect(c).toBeGreaterThan(0.95);
    expect(c).toBeLessThan(1);
  });
});

describe("every slider position", () => {
  it("never throws and never draws a well deeper than the view is wide", () => {
    const objects: FabricState[] = [
      ...PRESET_IDS.map((id) => stateForPreset(id)),
      { ...stateForPreset("earth"), object: { kind: "custom", mass: 1e-4, massUnit: "earth", radiusKm: 1e9 } },
      { ...stateForPreset("earth"), object: { kind: "custom", mass: 1e9, massUnit: "sun", radiusKm: 1 } },
    ];
    for (const base of objects) {
      const top = objectRadiusKm(base.object);
      const mass = objectMass(base.object);
      for (let i = 0; i <= 200; i++) {
        const radiusKm = top === null ? null : radiusFromPosition(i / 200, top, mass);
        for (const exaggeration of [null, 12]) {
          const s = { ...base, radiusKm, exaggeration };
          const b = bodyOf(s);
          const ext = viewExtent(b);
          const k = effectiveExaggeration(s, b, ext);
          expect(depthAt(0, b, ext) * 10 ** k).toBeLessThanOrEqual(ext);
          for (const f of [0, 0.3, 1]) expect(Number.isFinite(probeValues(f, b, ext).rate)).toBe(true);
        }
      }
    }
  });

  it("treats a body without a radius key as a black hole", () => {
    const b = { mass: 10 * SUN_MASS };
    expect(probeValues(0, b, viewExtent(b)).rate).toBe(0);
  });
});

describe("exaggeration", () => {
  it("shows Earth exaggerated (× 10,000) and compact objects at true scale", () => {
    const earth = bodyOf(DEFAULT_STATE);
    expect(autoExaggeration(earth, viewExtent(earth))).toBe(4);
    for (const id of ["neutron-star", "black-hole"] as const) {
      const b = bodyOf(stateForPreset(id));
      expect(autoExaggeration(b, viewExtent(b))).toBe(0);
    }
  });

  it("caps the factor so the well never gets deeper than the view is wide", () => {
    const s = { ...DEFAULT_STATE, exaggeration: 12 };
    const b = bodyOf(s);
    const ext = viewExtent(b);
    const k = effectiveExaggeration(s, b, ext);
    expect(k).toBe(maxExaggeration(b, ext));
    expect(depthAt(0, b, ext) * 10 ** k).toBeLessThanOrEqual(ext);
  });
});

describe("mesh and cross-section", () => {
  it("uses the physics heights and clock deficits at every vertex", () => {
    const b = bodyOf(stateForPreset("neutron-star"));
    const ext = viewExtent(b);
    const mesh = buildMesh(b, ext, 0, 16);
    expect(mesh.positions.length).toBe(17 * 17 * 3);
    const centre = 8 * 17 + 8;
    expect(mesh.positions[3 * centre + 1]).toBeCloseTo(-(flammHeight(ext, b) - flammHeight(0, b)) / ext, 6);
    expect(mesh.logDeficit[centre]).toBeCloseTo(Math.log10(1 - clockRate(0, b)), 12);
    expect(mesh.max).toBe(mesh.logDeficit[centre]);
  });

  it("shares one color range between the mesh, the SVG and the legend", () => {
    const b = bodyOf(DEFAULT_STATE);
    const ext = viewExtent(b);
    const mesh = buildMesh(b, ext, 4, 16);
    const range = colorRange(b, ext);
    expect(range.max).toBeCloseTo(mesh.max, 12);
    expect(range.min).toBeCloseTo(mesh.min, 12);
  });

  it("clamps a black hole's interior to the horizon and flags it", () => {
    const b = bodyOf(stateForPreset("black-hole"));
    const mesh = buildMesh(b, viewExtent(b), 0, 16);
    const centre = 8 * 17 + 8;
    expect(mesh.inHorizon[centre]).toBe(1);
    expect(mesh.inHorizon[0]).toBe(0);
    expect(mesh.logDeficit[centre]).toBe(0); // deficit 1 at the horizon
  });

  it("reuses its arrays when the resolution is unchanged", () => {
    const b = bodyOf(DEFAULT_STATE);
    const first = buildMesh(b, viewExtent(b), 4, 16);
    const again = buildMesh(b, viewExtent(b), 3, 16, first);
    expect(again.positions).toBe(first.positions);
    expect(buildMesh(b, viewExtent(b), 3, 8, first).positions).not.toBe(first.positions);
  });

  it("builds a 128×128 mesh quickly enough for slider drags", () => {
    const b = bodyOf(DEFAULT_STATE);
    const ext = viewExtent(b);
    buildMesh(b, ext, 4, 128);
    let best = Infinity;
    for (let i = 0; i < 5; i++) {
      const t0 = performance.now();
      buildMesh(b, ext, 4, 128);
      best = Math.min(best, performance.now() - t0);
    }
    expect(best).toBeLessThan(50);
  });

  it("draws a symmetric cross-section with the rim at 0", () => {
    const b = bodyOf(stateForPreset("sun"));
    const pts = crossSection(b, viewExtent(b), 2, 41);
    expect(pts[0]![1]).toBeCloseTo(0, 12);
    expect(pts[40]![1]).toBeCloseTo(0, 12);
    expect(pts[20]![1]).toBeLessThan(pts[10]![1]);
    expect(pts[5]![1]).toBeCloseTo(pts[35]![1], 12);
  });
});

describe("probe", () => {
  it("reads the physics module at the probe distance", () => {
    const b = bodyOf(DEFAULT_STATE);
    const ext = viewExtent(b);
    const v = probeValues(0.25, b, ext); // exactly at the surface (extent = 4R)
    expect(v.r).toBe(EARTH_RADIUS);
    expect(v.rate).toBe(clockRate(EARTH_RADIUS, b));
    expect(v.lostPerYearS).toBe(secondsLostPerYear(EARTH_RADIUS, b));
    expect(v.escape).toBe(escapeSpeed(EARTH_RADIUS, { mass: EARTH_MASS }));
    expect(v.horizon).toBeNull();
    expect(probeValues(0.1, b, ext)).toMatchObject({ inside: true, escape: null });
  });

  it("measures the distance to a black hole's horizon and clamps at it", () => {
    const b = bodyOf(stateForPreset("black-hole"));
    const ext = viewExtent(b);
    const rs = schwarzschildRadius(b.mass);
    expect(probeValues(0, b, ext)).toMatchObject({ r: rs, rate: 0, horizon: 0 });
    expect(probeValues(1, b, ext).horizon).toBeCloseTo(ext - rs, 6);
  });
});

describe("color ramp", () => {
  it("runs yellow (fast) to purple (slow) and normalizes per scene", () => {
    expect(rampPosition(-10, -10, -9)).toBe(0);
    expect(rampPosition(-9, -10, -9)).toBe(1);
    expect(rampPosition(-5, -5, -5)).toBe(0.5);
    expect(rampCss(0)).toBe("rgb(253 231 37)");
    expect(rampCss(1)).toBe("rgb(68 1 84)");
    const lum = (t: number) => rampRgb(t).reduce((a, c) => a + c, 0);
    for (let t = 0; t < 1; t += 0.1) expect(lum(t)).toBeGreaterThan(lum(t + 0.1));
    expect(rampGradient()).toMatch(/^linear-gradient/);
  });

  it("rampRgbInto writes the same color in place", () => {
    const out = new Float32Array(6);
    for (const t of [-1, 0, 0.37, 0.5, 1, 2]) {
      rampRgbInto(t, out, 3);
      expect([...out.subarray(3)]).toEqual(rampRgb(t).map((c) => Math.fround(c)));
    }
    expect([...out.subarray(0, 3)]).toEqual([0, 0, 0]);
  });
});

describe("labels", () => {
  it("formats distances, rates, speeds and factors via Intl", () => {
    expect(formatDistance(500, "en")).toBe("500 meters");
    expect(formatDistance(0.00887, "en")).toBe("8.87 millimeters");
    expect(formatDistance(6_378_100, "en")).toBe("6,378 kilometers");
    expect(formatDistance(2.78e9, "en")).toBe("2.78 million kilometers");
    expect(formatRate(0.9999999993, 7e-10, "en")).toBe("0.9999999993");
    expect(formatRate(0.8096, 0.1904, "en")).toBe("0.8096");
    expect(formatSpeed(11_186, "en")).toEqual({ kind: "kms", value: "11.2 kilometers per second" });
    expect(formatSpeed(0.6 * 299_792_458, "en")).toEqual({ kind: "c", value: "60%" });
    expect(formatFactor(4, "en")).toBe("10,000");
    expect(formatFactor(10, "en")).toBe("10 billion");
  });
});

describe("analogy (rubber sheet)", () => {
  const one = [{ weight: 2 as const, x: 0, y: 0 }];

  it("softening keeps the centre finite: w/ε there", () => {
    expect(potential(0, 0, one)).toBeCloseTo(2 / SOFTENING, 12);
    expect(Number.isFinite(potential(0.3, -0.2, [{ weight: 3, x: 0.3, y: -0.2 }]))).toBe(true);
  });

  it("is symmetric around a single object (mirror and rotation)", () => {
    const rotated = (t: number) =>
      potential(0.2 + 0.3 * Math.cos(t), -0.1 + 0.3 * Math.sin(t), [{ weight: 1, x: 0.2, y: -0.1 }]);
    for (const t of [0.3, 1.1, 2.5, 4]) expect(rotated(t)).toBeCloseTo(rotated(0), 12);
    const o = [{ weight: 1 as const, x: 0.2, y: -0.1 }];
    const at = (dx: number, dy: number) => potential(0.2 + dx, -0.1 + dy, o);
    expect(at(0.3, 0)).toBeCloseTo(at(-0.3, 0), 12);
    expect(at(0.3, 0)).toBeCloseTo(at(0, 0.3), 12);
    expect(at(0.21, 0.21)).toBeCloseTo(at(-0.21, -0.21), 12);
    // Further away is shallower.
    expect(at(0.1, 0)).toBeGreaterThan(at(0.5, 0));
  });

  it("superposes: wells add up", () => {
    const a = { weight: 1 as const, x: -0.3, y: 0 };
    const b = { weight: 3 as const, x: 0.4, y: 0.2 };
    for (const [x, y] of [
      [0, 0],
      [0.5, -0.5],
      [-0.9, 0.9],
    ] as const) {
      expect(potential(x, y, [a, b])).toBeCloseTo(potential(x, y, [a]) + potential(x, y, [b]), 12);
    }
    // Between two wells the sheet is deeper than either alone would make it (overlap).
    const both = analogyFrame([a, b]);
    const solo = analogyFrame([b]);
    expect(sheetDepth(0.05, 0.1, [a, b], both)).toBeGreaterThan(sheetDepth(0.05, 0.1, [b], solo));
    expect(sheetDepth(0.05, 0.1, [a, b], both)).toBeGreaterThan(sheetDepth(0.05, 0.1, [a], analogyFrame([a])));
  });

  it("puts the flattest point at 0 and never goes deeper than 1", () => {
    const stacked = [1, 2, 3].map(() => ({ weight: 3 as const, x: 0, y: 0 }));
    for (const objects of [one, DEFAULT_ANALOGY, stacked]) {
      const sheet = buildSheet(objects, 32);
      const depths = [...sheet.depth];
      expect(Math.min(...depths)).toBeCloseTo(0, 6);
      expect(Math.max(...depths)).toBeLessThanOrEqual(1 + 1e-6);
      expect(Math.max(...depths)).toBeGreaterThan(0.1);
    }
    expect(analogyFrame(one).scale).toBe(K);
    expect(analogyFrame(stacked).scale).toBeLessThan(K);
  });

  it("never goes deeper than 1 between the frame's samples (close stacks, odd resolutions)", () => {
    const close = [
      { weight: 3 as const, x: 0.01, y: 0 },
      { weight: 3 as const, x: -0.02, y: 0.01 },
      { weight: 3 as const, x: 0, y: -0.015 },
    ];
    for (const segments of [63, 100]) expect(Math.max(...buildSheet(close, segments).depth)).toBeLessThanOrEqual(1);
  });

  it("builds the sheet in buildMesh's layout and reuses its arrays", () => {
    const a = buildSheet(DEFAULT_ANALOGY, 16);
    expect(a.positions.length).toBe(17 * 17 * 3);
    expect([a.positions[0], a.positions[2]]).toEqual([-1, -1]);
    expect(a.positions[a.positions.length - 3]).toBe(1);
    const b = buildSheet(one, 16, a);
    expect(b.positions).toBe(a.positions);
    expect(b.depth).toBe(a.depth);
    expect(buildSheet(one, 8, a).depth).not.toBe(a.depth);
  });

  it("adds up to 3 objects at free spots, removes but keeps one, clamps moves", () => {
    let objects = [...DEFAULT_ANALOGY];
    objects = addObject(objects);
    expect(objects).toHaveLength(3);
    const third = objects[2]!;
    for (const o of DEFAULT_ANALOGY) expect(Math.hypot(o.x - third.x, o.y - third.y)).toBeGreaterThan(0.3);
    expect(addObject(objects)).toHaveLength(MAX_OBJECTS);
    objects = removeObject(objects, 0);
    expect(objects).toHaveLength(2);
    expect(removeObject(removeObject(objects, 0), 0)).toHaveLength(1);
    const moved = moveObject(objects, 1, 3, -0.123456);
    expect(moved[1]).toMatchObject({ x: LIMIT, y: -0.12 });
    expect(moved[0]).toBe(objects[0]);
    expect(setWeight(objects, 0, 1)[0]!.weight).toBe(1);
    expect(moveObject(objects, 0, Number.NaN, 0.2)[0]).toMatchObject({ x: objects[0]!.x, y: 0.2 });
    expect(Object.is(moveObject(objects, 0, -0.001, 0)[0]!.x, 0)).toBe(true);
  });

  it("URL form round-trips and rejects anything unreadable", () => {
    expect(decodeAnalogy(encodeAnalogy(DEFAULT_ANALOGY))).toEqual(DEFAULT_ANALOGY);
    expect(decodeAnalogy("2,0.123,-0.456")).toEqual([{ weight: 2, x: 0.12, y: -0.46 }]);
    // A link made before the Analogy view existed opens the Real view with the default objects.
    expect(decodeState(new URLSearchParams("v=1&o=neutron-star&p=0.3&pa=1"))).toMatchObject({
      view: "real",
      analogy: DEFAULT_ANALOGY,
    });
    for (const bad of ["", "4,0,0", "1,0", "1,0,1.5", "1,0,0;1,0,0;1,0,0;1,0,0", "1,x,0", "1,,0", null]) {
      expect(decodeAnalogy(bad)).toBeUndefined();
    }
    const q = encodeState({ ...DEFAULT_STATE, view: "analogy" });
    expect(q.get("view")).toBe("analogy");
    expect(q.has("a")).toBe(false); // default objects keep the URL short
    expect(decodeState(new URLSearchParams("v=1&o=sun&view=nope&a=9,9,9"))).toMatchObject({
      view: "real",
      analogy: DEFAULT_ANALOGY,
    });
  });
});

describe("light and orbits", () => {
  const sun = bodyOf(stateForPreset("sun"));
  const sunExtent = viewExtent(sun);
  const hole = bodyOf(stateForPreset("black-hole"));
  const holeExtent = viewExtent(hole);
  const star = bodyOf(stateForPreset("neutron-star"));
  const starExtent = viewExtent(star);
  const ARCSEC = Math.PI / (180 * 3600);
  const C = SPEED_OF_LIGHT;

  it("light grazing the Sun bends 1.75 arcseconds, the library value at b = impactParameter(r0)", () => {
    const r0 = distanceFromPosition(1, sun, sunExtent, "light");
    expect(r0).toBe(sun.radius);
    const path = lightPath(sun, r0, sunExtent);
    expect(path.outcome).toBe("pass");
    expect(path.r0).toBe(r0);
    expect(path.b).toBe(impactParameter(r0, sun.mass));
    expect(path.deflection).toBe(lightBending(path.b as number, { mass: sun.mass }));
    expect((path.deflection as number) / ARCSEC).toBeCloseTo(1.75, 2);
    expect(path.caveat).toBe(false);
  });

  it("the drawn ray enters level, leaves turned by exactly the drawn angle and passes at r0", () => {
    const cases: [ReturnType<typeof bodyOf>, number][] = [
      [sun, sunExtent],
      [star, starExtent],
      [hole, holeExtent],
    ];
    for (const [body, extent] of cases) {
      for (const t of [0, 0.4, 0.8, 1]) {
        const r0 = distanceFromPosition(t, body, extent, "light");
        const path = lightPath(body, r0, extent);
        if (path.outcome !== "pass") continue;
        const pts = path.points;
        const drawn = path.drawnDeflection as number;
        expect(drawn).toBe((path.deflection as number) * 10 ** path.factorExp);
        if (path.factorExp > 0) {
          expect(drawn).toBeGreaterThan((6 * Math.PI) / 180);
          expect(drawn).toBeLessThanOrEqual((60 * Math.PI) / 180 + 1e-12);
        }
        expect(pts[0]).toEqual([-VIEW, r0 / extent]);
        expect(Math.abs(heading(pts[0]!, pts[1]!))).toBeLessThan(1e-9);
        expect(Math.abs(heading(pts.at(-2)!, pts.at(-1)!) + drawn)).toBeLessThan(1e-9);
        const closest = Math.min(...pts.map(([x, y]) => Math.hypot(x, y)));
        expect(closest).toBeCloseTo(r0 / extent, 9);
        const [ex, ey] = pts.at(-1)!;
        expect(Math.max(Math.abs(ex), Math.abs(ey))).toBeCloseTo(VIEW, 9);
      }
    }
    // The geometry alone: a 30° bend turns by 30°.
    const ray = bentRay(0.5, Math.PI / 6);
    expect(heading(ray.at(-2)!, ray.at(-1)!)).toBeCloseTo(-Math.PI / 6, 12);
  });

  it("black holes capture rays whose closest approach would be inside the photon sphere", () => {
    const rs = schwarzschildRadius(hole.mass);
    expect(captureImpact(hole.mass) / rs).toBeCloseTo(2.598, 3);
    expect(impactParameter(1.5 * rs, hole.mass)).toBeCloseTo(captureImpact(hole.mass), -1);
    expect(lightPath(hole, 1.5 * rs, holeExtent).outcome).toBe("captured");
    expect(lightPath(hole, distanceFromPosition(1, hole, holeExtent, "light"), holeExtent).outcome).toBe("captured");
    const near = lightPath(hole, 1.6 * rs, holeExtent);
    expect(near.outcome).toBe("pass");
    expect(near.b as number).toBeGreaterThan(captureImpact(hole.mass));
    expect(near.caveat).toBe(true);
  });

  it("rays hit a star only below its surface; the slider's end grazes it exactly", () => {
    expect(lightPath(sun, 0.5 * (sun.radius as number), sunExtent).outcome).toBe("hits");
    const graze = lightPath(star, distanceFromPosition(1, star, starExtent, "light"), starExtent);
    expect(graze.outcome).toBe("pass");
    expect(graze.r0).toBe(star.radius);
    expect(graze.caveat).toBe(true);
    // A star squeezed inside its photon sphere: the slider stops just outside 1.5 r_s, and passes
    // there (the boundary itself is the black hole's capture case).
    const rs = schwarzschildRadius(star.mass);
    const squeezed = { mass: star.mass, radius: 1.3 * rs };
    const edge = distanceFromPosition(1, squeezed, starExtent, "light");
    expect(edge / rs).toBeCloseTo(1.5, 5);
    expect(edge).toBeGreaterThan(1.5 * rs);
    expect(lightPath(squeezed, edge, starExtent).outcome).toBe("pass");
    // Marbles never start inside 3 r_s (see the launch-speed test).
    expect(distanceFromPosition(1, squeezed, starExtent, "marble")).toBe(3 * rs);
  });

  it("fallsIn is the exact Schwarzschild capture rule, not a Newtonian periapsis cut", () => {
    const rs = schwarzschildRadius(hole.mass);
    const circular = (d: number) => Math.sqrt((GRAVITATIONAL_CONSTANT * hole.mass) / d);
    // Newtonian circular speed at 3 r_s is not enough in GR: it falls in.
    expect(fallsIn(3 * rs, circular(3 * rs), hole.mass)).toBe(true);
    expect(fallsIn(2.5 * rs, circular(2.5 * rs), hole.mass)).toBe(true);
    // √2 × that is 0.632 c, above the GR circular speed there (0.577 c) with E² = 1: it climbs away.
    expect(fallsIn(2.5 * rs, Math.SQRT2 * circular(2.5 * rs), hole.mass)).toBe(false);
    // Far out it stays up, and a GR circular orbit (v = c √(r_s / (2(r − r_s)))) at 6 r_s survives.
    expect(fallsIn(20 * rs, circular(20 * rs), hole.mass)).toBe(false);
    expect(fallsIn(6 * rs, C * Math.sqrt(rs / (2 * 5 * rs)) * 1.0001, hole.mass)).toBe(false);
    // Slow marbles fall in; light-speed-ish ones at 2 r_s escape.
    expect(fallsIn(10 * rs, 0.2 * circular(10 * rs), hole.mass)).toBe(true);
    expect(fallsIn(2 * rs, 0.999 * C, hole.mass)).toBe(false);
  });

  it("marbles: circular at f = 1, escape from √2, orbit period, hits and captures", () => {
    const d = 2 * (sun.radius as number);
    const circle = marblePath(sun, d, 1, sunExtent);
    expect(circle.outcome).toBe("orbit");
    for (const [x, y] of circle.points) expect(Math.hypot(x, y) * sunExtent).toBeCloseTo(d, -3);
    const gm = GRAVITATIONAL_CONSTANT * sun.mass;
    expect(circle.periodS).toBeCloseTo(2 * Math.PI * Math.sqrt(d ** 3 / gm), 0);
    expect(marblePath(sun, d, 1.4, sunExtent).outcome).toBe("orbit");
    const escape = marblePath(sun, d, 1.42, sunExtent);
    expect(escape.outcome).toBe("escape");
    const [ex, ey] = escape.points.at(-1)!;
    expect(Math.hypot(ex, ey)).toBeCloseTo(2, 9);
    expect(marblePath(sun, d, MAX_SPEED, sunExtent).points.at(-1)!.every(Number.isFinite)).toBe(true);
    // Too slow: the far point of the ellipse is the start, the near point is inside the Sun; the path
    // ends on the surface.
    const hit = marblePath(sun, d, 0.3, sunExtent);
    expect(hit.outcome).toBe("hits");
    const [hx, hy] = hit.points.at(-1)!;
    expect(Math.hypot(hx, hy) * sunExtent).toBeCloseTo(sun.radius as number, -3);
    const rs = schwarzschildRadius(hole.mass);
    expect(distanceFromPosition(1, hole, holeExtent, "marble")).toBe(3 * rs);
    expect(marblePath(hole, 3 * rs, 1, holeExtent).outcome).toBe("captured");
    expect(marblePath(hole, 10 * rs, 0.4, holeExtent).outcome).toBe("captured");
    const wide = marblePath(hole, 20 * rs, 1, holeExtent);
    expect(wide.outcome).toBe("orbit");
    expect(wide.caveat).toBe(false);
    expect(marblePath(hole, 8 * rs, 1, holeExtent).caveat).toBe(true);
  });

  it("marble launches stay below c, even from the surface of the most compact star", () => {
    const rs = schwarzschildRadius(star.mass);
    for (const k of [9 / 8, 1.2, 1.6, 2, 2.9, 4]) {
      const body = { mass: star.mass, radius: k * rs };
      const d = distanceFromPosition(1, body, starExtent, "marble");
      expect(d).toBe(Math.max(k * rs, 3 * rs));
      const v = MAX_SPEED * Math.sqrt((GRAVITATIONAL_CONSTANT * star.mass) / d);
      expect(v / C).toBeLessThan(0.75);
      expect(marblePath(body, d, MAX_SPEED, starExtent).points.flat().every(Number.isFinite)).toBe(true);
    }
    expect(() => reaches(3 * rs, C, star.mass, rs)).toThrow(RangeError);
  });

  it("close to a compact star the exact rule decides a hit, even where the Newtonian conic misses", () => {
    const R = star.radius as number;
    const circular = (d: number) => Math.sqrt((GRAVITATIONAL_CONSTANT * star.mass) / d);
    // The neutron star sits inside 3 r_s: a Newtonian circular launch at 1.2 R spirals onto it.
    expect(reaches(1.2 * R, circular(1.2 * R), star.mass, R)).toBe(true);
    const close = marblePath(star, 1.2 * R, 1, starExtent);
    expect(close.periapsis).toBeGreaterThanOrEqual(R * (1 - 1e-9));
    expect(close.outcome).toBe("hits");
    expect(close.exact).toBe(true);
    expect(close.caveat).toBe(false);
    const [cx, cy] = close.points.at(-1)!;
    expect(Math.hypot(cx, cy) * starExtent).toBeCloseTo(R, -1);
    // Far out the exact rule agrees with the orbit.
    expect(reaches(20 * R, circular(20 * R), star.mass, R)).toBe(false);
    expect(marblePath(star, 20 * R, 1, starExtent).outcome).toBe("orbit");
  });

  it("launched from a star's surface: orbit below √2, escape above, hit below 1 — never decided by rounding", () => {
    for (const id of PRESET_IDS) {
      const body = bodyOf(stateForPreset(id));
      if (body.radius == null) continue;
      const extent = viewExtent(body);
      const d = distanceFromPosition(1, body, extent, "marble");
      for (let f = 0.3; f <= MAX_SPEED + 1e-9; f += 0.05) {
        const path = marblePath(body, d, +f.toFixed(2), extent);
        const label = `${id} f=${f.toFixed(2)}`;
        if (f < 1 - 1e-9) expect(path.outcome, label).toBe("hits");
        else if (d <= body.radius && f < Math.SQRT2) {
          expect(path.outcome, label).toBe("orbit");
          expect(path.points.length, label).toBe(361);
        } else if (d <= body.radius) expect(path.outcome, label).toBe("escape");
        expect(path.periapsis, label).toBeLessThanOrEqual(d);
        if (f >= 1) expect(path.periapsis, label).toBe(d);
      }
    }
    // A Newtonian capture is not "exact"; a black-hole fall is, with no orbit caveat.
    const rs = schwarzschildRadius(hole.mass);
    const fall = marblePath(hole, 3 * rs, 1, holeExtent);
    expect(fall.exact).toBe(true);
    expect(fall.caveat).toBe(false);
    expect(marblePath(sun, 2 * (sun.radius as number), 0.3, sunExtent).exact).toBe(false);
  });

  it("a path that hits ends on the surface at the conic's crossing angle", () => {
    const d = 2 * (sun.radius as number);
    const R = sun.radius as number;
    const hit = marblePath(sun, d, 0.3, sunExtent);
    const [hx, hy] = hit.points.at(-1)!;
    // r(θ) = p / (1 + e cos θ) with ω = 0 (launched at apoapsis): cos θ = (p / R − 1) / e.
    const gm = GRAVITATIONAL_CONSTANT * sun.mass;
    const v = 0.3 * Math.sqrt(gm / d);
    const h = d * v;
    const e = Math.sqrt(1 + (2 * (v * v / 2 - gm / d) * h * h) / (gm * gm));
    const theta = Math.acos((h * h / gm / R - 1) / e);
    expect(Math.atan2(hy, hx)).toBeCloseTo(theta, 9);
    // Launched slowly from the surface itself: it goes straight back down, ending next to the start.
    const surface = marblePath(sun, R, 0.5, sunExtent);
    expect(surface.outcome).toBe("hits");
    expect(surface.points.length).toBeLessThanOrEqual(3);
  });

  it("distance slider is log-spaced from the edge to the closest distance, exact at both ends", () => {
    expect(distanceFromPosition(0, sun, sunExtent, "light")).toBe(sunExtent);
    expect(distanceFromPosition(1, sun, sunExtent, "marble")).toBe(sun.radius);
    const mid = distanceFromPosition(0.37, hole, holeExtent, "light");
    expect(positionFromDistance(mid, hole, holeExtent, "light")).toBeCloseTo(0.37, 12);
    expect(distanceFromPosition(1, hole, holeExtent, "light")).toBe(schwarzschildRadius(hole.mass));
  });

  it("URL: launch round-trips (rounded) and bad values fall back", () => {
    expect(decodeLaunch(new URLSearchParams(""))).toBeNull();
    expect(decodeLaunch(new URLSearchParams("l=rocket"))).toBeNull();
    expect(decodeLaunch(new URLSearchParams("l=marble&ld=7&lf=9"))).toEqual({ ...DEFAULT_LAUNCH, kind: "marble" });
    expect(decodeLaunch(new URLSearchParams("l=light&ld=0.2&lf=1.5"))).toEqual({ kind: "light", d: 0.2, f: 1 });
    const q = new URLSearchParams();
    encodeLaunch({ kind: "marble", d: 0.123456789, f: 1.0500000001 }, q);
    expect(q.toString()).toBe("l=marble&ld=0.1235&lf=1.05");
    expect(decodeLaunch(q)).toEqual({ kind: "marble", d: 0.1235, f: 1.05 });
  });
});
