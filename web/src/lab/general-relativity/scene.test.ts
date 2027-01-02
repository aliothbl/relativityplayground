import { describe, expect, it } from "vitest";
import { elevatorLightDrop, STANDARD_GRAVITY } from "../../physics";
import { decodeState as decodeFabric } from "../../scenarios/fabric/state";
import { decodeState as decodeGravity } from "../../scenarios/gravity/state";
import { decodeLab, encodeLab } from "../engine/codec";
import {
  DURATION,
  ENLARGED,
  ENTRY,
  FRAMES,
  GPS_QUESTION,
  gpsPerDay,
  HEIGHT,
  LINKS,
  type Params,
  PREDICTION,
  readings,
  scene,
  shownCabins,
  SPECS,
  stationFlow,
  stationParams,
  STOPS,
  SUN_QUESTION,
  sunBend,
  WIDTH,
  worldOf,
} from "./scene";

const P: Params = { ac: STANDARD_GRAVITY, pl: 0, sa: 0, ss: 0, ga: 0, gs: 0 };
const end = (k: number, p = P) => scene(DURATION, p, k);

describe("web/scenarios/general-relativity-elevator", () => {
  it("inside, the cabin is still and the light bends down; outside, the light is straight and the cabin rises", () => {
    expect(PREDICTION.options[PREDICTION.correct]).toBe("down");
    const inside = end(0);
    expect(inside.lift).toBe(0);
    expect(inside.path[0]).toEqual([0, ENTRY]);
    const heights = inside.path.map(([, y]) => y);
    for (let i = 1; i < heights.length; i++)
      expect(heights[i]!).toBeLessThan(heights[i - 1]!);
    // Halfway across it has dropped a quarter of the way: a parabola.
    expect((ENTRY - heights[12]!) / (ENTRY - heights[24]!)).toBeCloseTo(0.25, 6);
    const outside = end(1);
    expect(outside.path.every(([, y]) => y === ENTRY)).toBe(true);
    expect(outside.lift).toBeGreaterThan(0);
  });

  it("both frames, and every picture between them, agree on where the light meets the cabin", () => {
    for (const t of [0, 1, 2.5, DURATION])
      for (const k of [0, 0.3, 1]) {
        const s = scene(t, P, k);
        const above = s.path.at(-1)![1] - s.lift;
        expect(above).toBeCloseTo(
          ENTRY - elevatorLightDrop(s.light, P.ac) * ENLARGED,
          12,
        );
      }
    expect(scene(0, P, 1).lift).toBe(0);
    expect(scene(99, P, 0).light).toBe(WIDTH);
  });

  it("stops, place names and cabins shown", () => {
    for (const s of STOPS) expect(worldOf(s.g)).toBe(s.id);
    expect(worldOf(9.7)).toBeNull();
    expect([0, 1, 2].map(shownCabins)).toEqual([
      ["planet", "space"],
      ["planet"],
      ["space"],
    ]);
  });
});

describe("web/scenarios/general-relativity-enlarged", () => {
  it("3 m, 10 ns and 0.49 × 10⁻¹⁵ m on Earth, drawn 10¹⁵ times larger and always inside the cabin", () => {
    // The page says "a million billion times" in words: change lab_gr_enlarged with this number.
    expect(ENLARGED).toBe(1e15);
    const r = readings(P);
    expect(r.time * 1e9).toBeCloseTo(10.007, 3);
    expect(r.drop * 1e15).toBeCloseTo(0.491, 3);
    expect(end(1).lift).toBeCloseTo(0.491, 3);
    const most = end(0, { ...P, ac: SPECS.ac.max }).path.at(-1)![1];
    expect(most).toBeGreaterThan(0);
    expect(ENTRY).toBeLessThan(HEIGHT);
    // "Smaller than a proton" (1.7 × 10⁻¹⁵ m across) holds at every acceleration offered.
    expect(readings({ ...P, ac: SPECS.ac.max }).drop).toBeLessThan(1.68e-15);
  });
});

describe("web/scenarios/general-relativity-stations", () => {
  const arcsec = (rad: number) => ((rad * 180) / Math.PI) * 3600;

  it("the Sun bends light by 1.75″, twice the elevator's share", () => {
    expect(SUN_QUESTION.options[SUN_QUESTION.correct]).toBe("twice");
    expect(arcsec(sunBend().full)).toBeCloseTo(1.75, 2);
    expect(sunBend().full / sunBend().elevator).toBe(2);
  });

  it("GPS would drift 11.5 km per day: 10 km is the closest option", () => {
    const { meters, microseconds } = gpsPerDay();
    expect(meters / 1000).toBeCloseTo(11.52, 2);
    expect(microseconds).toBeCloseTo(38.44, 2);
    const off = GPS_QUESTION.options.map((x) => Math.abs(Math.log(x / meters)));
    expect(off.indexOf(Math.min(...off))).toBe(GPS_QUESTION.correct);
  });

  it("the links open the Sun's grid, that light ray, an orbit and the GPS story without correction", () => {
    const query = (link: string) => new URLSearchParams(link.split("?")[1]);
    for (const id of ["grid", "light", "orbit"] as const) {
      expect(LINKS[id].startsWith("/spacetime-fabric/?")).toBe(true);
      const s = decodeFabric(query(LINKS[id]));
      expect(s.object).toEqual({ kind: "preset", id: "sun" });
      expect(s.launch?.kind).toBe(
        { grid: undefined, light: "light", orbit: "marble" }[id],
      );
    }
    expect(decodeFabric(query(LINKS.light)).launch?.d).toBe(1); // the Sun's edge
    expect(LINKS.gps.startsWith("/gravity-clocks/?")).toBe(true);
    expect(decodeGravity(query(LINKS.gps))).toMatchObject({
      place: "gps",
      gps: { open: true, days: 1, correctionOff: true },
    });
  });

  it("an extra question round-trips, and shows no verdict without an answer", () => {
    for (const [a, s] of [
      [0, 0],
      [1, 0],
      [3, 1],
    ] as const)
      expect(stationParams(stationFlow(a, s))).toEqual([a, s]);
    expect(stationFlow(0, 1)).toEqual({ step: "predict", answer: null });
    expect(stationParams({ step: "reveal", answer: 2 })).toEqual([3, 1]);
  });
});

describe("web/scenarios/general-relativity-access", () => {
  it("the whole state survives the link, and bad values fall back to the defaults", () => {
    const state = {
      flow: { step: "explore", answer: 0 },
      frame: 1,
      rate: 0.25,
      t: 2.5,
      params: { ac: 3.71, pl: 2, sa: 2, ss: 1, ga: 1, gs: 0 },
    } as const;
    expect(
      decodeLab<Params>(encodeLab<Params>(state, SPECS), SPECS, FRAMES),
    ).toEqual(state);
    expect(
      decodeLab<Params>("?v=1&ac=0&pl=3&sa=4&ga=-1&f=9", SPECS, FRAMES),
    ).toMatchObject({ params: P, frame: 0 });
  });
});
