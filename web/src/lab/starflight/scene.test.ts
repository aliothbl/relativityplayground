import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { aberrationAngle, beaming, dopplerFactor } from "../../physics";
import { decodeLab, encodeLab } from "../engine/codec";
import { glow, GLOWS, shareAt, TABLE, temperature } from "./light";
import {
  type Catalogue,
  dotAlpha,
  dotSize,
  drawStars,
  DURATION,
  figure,
  FRAMES,
  fromGap,
  MIN_STARS,
  nextCount,
  type Params,
  PREDICTION,
  project,
  readCatalogue,
  readings,
  ring,
  scene,
  seeStar,
  SPECS,
  SPEED_STOPS,
  toGap,
} from "./scene";
import file from "./stars.json";

const cat = readCatalogue(file);
const P: Params = { gp: 0.1, ab: 1, dp: 1, bm: 1, lk: 0, kn: 1 };
const rest = scene(0, P, 0);
const ship = scene(0, P, 1);
const dist = (c: Catalogue, i: number) =>
  Math.hypot(c.at[i * 3]!, c.at[i * 3 + 1]!, c.at[i * 3 + 2]!);

/** A sky of hand-placed stars, all Sun-like. */
const sky = (...at: [number, number, number][]): Catalogue => skyOf(at);
const skyOf = (at: [number, number, number][]): Catalogue => ({
  count: at.length,
  at: Float32Array.from(at.flat()),
  kelvin: Float32Array.from(at, () => 5800),
  mag: Float32Array.from(at, () => 3),
  lines: [],
});

describe("web/scenarios/starflight-catalogue", () => {
  it("holds the 8,920 naked-eye stars, brightest first, without the Sun", () => {
    expect(cat.count).toBe(8920);
    expect(cat.mag[0]).toBeCloseTo(-1.44, 2); // Sirius
    expect(dist(cat, 0)).toBeCloseTo(8.6, 1);
    expect(cat.mag[cat.count - 1]).toBeLessThanOrEqual(6.5);
    for (let i = 1; i < cat.count; i++)
      expect(cat.mag[i]! >= cat.mag[i - 1]!).toBe(true);
    expect(file.licence).toContain("CC BY-SA 4.0");
  });

  it("puts Orion's belt ahead, and the sky the right way round: Betelgeuse up left, Rigel down right", () => {
    const at = (hip: keyof typeof file.orion) =>
      project(...seeStar(cat, file.orion[hip], rest).dir, 0)!;
    expect(Math.hypot(...at("26311"))).toBeLessThan(1e-3); // Alnilam
    const [bx, by] = at("27989");
    const [rx, ry] = at("24436");
    expect(bx < 0 && by > 0).toBe(true);
    expect(rx > 0 && ry < 0).toBe(true);
    expect(cat.kelvin[file.orion["27989"]]!).toBeLessThan(4000); // red
    expect(cat.kelvin[file.orion["24436"]]!).toBeGreaterThan(10000); // blue
  });

  it("refuses a file whose size or Orion does not match", () => {
    expect(() => readCatalogue({ ...file, count: 10 })).toThrow(RangeError);
    expect(() => readCatalogue({ ...file, orion: {} })).toThrow(RangeError);
  });

  it("is never fetched while building: the script only reads a local file", () => {
    const script = new URL("../../../scripts/star-catalogue.mjs", import.meta.url);
    expect(existsSync(script)).toBe(true);
    expect(() =>
      execFileSync(process.execPath, [script.pathname, "/missing.csv"], {
        stdio: "pipe",
      }),
    ).toThrow(/ENOENT/);
  });
});

describe("web/scenarios/starflight-physics", () => {
  const side = sky([10, 0, 0]);

  it("bends directions with aberrationAngle: a star at the side appears 25.8° from ahead at 0.9c", () => {
    const { dir } = seeStar(side, 0, ship);
    const angle = Math.atan2(Math.hypot(dir[0], dir[1]), dir[2]);
    expect(angle).toBeCloseTo(aberrationAngle(Math.PI / 2, { gap: 0.1 }), 12);
    expect((angle * 180) / Math.PI).toBeCloseTo(25.84, 2);
    expect(Math.hypot(...dir)).toBeCloseTo(1, 12);
    // Off: it stays where it is at rest.
    expect(seeStar(side, 0, { ...ship, ab: false }).dir[0]).toBeCloseTo(1, 12);
  });

  it("multiplies the temperature by D, and only when Doppler is on", () => {
    const ahead = sky([0, 0, 10]);
    const behind = sky([0, 0, -10]);
    const d = Math.sqrt(1.9 / 0.1);
    expect(seeStar(ahead, 0, ship).kelvin).toBeCloseTo(5800 * d, 6);
    expect(seeStar(behind, 0, ship).kelvin).toBeCloseTo(5800 / d, 6);
    expect(seeStar(ahead, 0, { ...ship, dp: false }).kelvin).toBe(5800);
  });

  it("one star gains D² and the sky D⁴: the other D² is the crowding of the stars", () => {
    const beamed = { ...ship, dp: false };
    const d = dopplerFactor(0, { gap: 0.1 });
    const gain = 10 ** (0.4 * (3 - seeStar(sky([0, 0, 10]), 0, beamed).mag));
    expect(gain).toBeCloseTo(d ** 2, 6);
    expect(seeStar(sky([0, 0, 10]), 0, { ...beamed, bm: false }).mag).toBe(3);
    // Crowding straight ahead: a small circle of apparent sky holds D² times its area at rest.
    const small = 1e-4;
    const atRest = Math.PI - aberrationAngle(Math.PI - small, { gap: 0.1 });
    expect((atRest / small) ** 2).toBeCloseTo(d ** 2, 4);
    expect(gain * (atRest / small) ** 2).toBeCloseTo(
      beaming(0, { gap: 0.1 }),
      1,
    );
  });

  it("dims what leaves the visible range: behind, a star almost vanishes", () => {
    const behind = seeStar(sky([0, 0, -10]), 0, ship);
    expect(dotAlpha(behind.mag)).toBe(0);
    // Light that is mostly visible at rest: about 45% for a Sun-like star.
    expect(10 ** shareAt(5800)).toBeGreaterThan(0.4);
    expect(10 ** shareAt(5800)).toBeLessThan(0.5);
  });

  it("colors: cool stars red, Sun-like almost white, hot ones blue, over the whole table", () => {
    const [r3, , b3] = glow(3000).rgb;
    expect(r3).toBe(255);
    expect(b3).toBeLessThan(160);
    expect(Math.min(...glow(6500).rgb)).toBeGreaterThan(230);
    const [r, , b] = glow(30000).rgb;
    expect(b).toBe(255);
    expect(r).toBeLessThan(190);
    for (const { rgb, share } of GLOWS) {
      expect(rgb.every((v) => v >= 0 && v <= 255)).toBe(true);
      expect(share <= 0 && share >= -12).toBe(true);
    }
    // The table covers every star at every speed.
    const d = dopplerFactor(0, { gap: 0.001 });
    expect(Math.max(...cat.kelvin) * d).toBeLessThan(10 ** TABLE.to);
    expect(Math.min(...cat.kelvin) / d).toBeGreaterThan(10 ** TABLE.from);
    expect(temperature(0.65)).toBeCloseTo(5770, -2);
  });
});

describe("web/scenarios/starflight-scene", () => {
  it("the answer at 0.9c: 6–7% of the stars within 30° ahead at rest, most of them from the ship", () => {
    expect(PREDICTION.options[PREDICTION.correct]).toBe("ahead");
    const a = readings(cat, rest);
    const b = readings(cat, ship);
    expect(a.ahead.stars / a.total).toBeGreaterThan(0.05);
    expect(a.ahead.stars / a.total).toBeLessThan(0.11);
    expect(b.ahead.stars / b.total).toBeGreaterThan(0.5);
    expect(b.behind.stars).toBeLessThan(a.behind.stars / 10);
    expect(b.ahead.doppler).toBeCloseTo(4.3589, 4);
    expect(b.ahead.brightness).toBeCloseTo(361, 9);
    expect(b.behind.brightness).toBeCloseTo(1 / 361, 12);
    expect(b.ahead.peak).toBeCloseTo(114.7, 1);
    expect(b.behind.peak).toBeCloseTo(2179.4, 1);
  });

  it("counts exactly the stars drawn inside the circles", () => {
    const v = scene(6, P, 1);
    let ahead = 0;
    let behind = 0;
    for (let i = 0; i < cat.count; i++) {
      const z = seeStar(cat, i, v).dir[2];
      if (z >= Math.cos(Math.PI / 6)) ahead += 1;
      if (z <= -Math.cos(Math.PI / 6)) behind += 1;
    }
    const r = readings(cat, v);
    expect([r.ahead.stars, r.behind.stars]).toEqual([ahead, behind]);
  });

  it("an effect that is off reads as at rest, and only that one", () => {
    const still = readings(cat, rest);
    const all = readings(cat, ship);
    const noAb = readings(cat, { ...ship, ab: false });
    expect(noAb.ahead).toEqual({
      ...all.ahead,
      stars: still.ahead.stars,
      brightness: expect.closeTo(19, 9),
    });
    const noDp = readings(cat, { ...ship, dp: false });
    expect(noDp.ahead).toEqual({ ...all.ahead, doppler: 1, peak: 500 });
    const noBm = readings(cat, { ...ship, bm: false });
    expect(noBm.behind).toEqual({
      ...all.behind,
      brightness: expect.closeTo(1 / 19, 12),
    });
    const neither = readings(cat, { ...ship, ab: false, bm: false });
    expect(neither.ahead.brightness).toBe(1);
  });

  it("the brightness read is the light drawn per patch of sky, for every pair of toggles", () => {
    // An even sky: 200,000 stars spread over a sphere.
    const n = 200_000;
    const even = skyOf(
      Array.from({ length: n }, (_, i): [number, number, number] => {
        const z = 1 - (2 * i + 1) / n;
        const r = Math.sqrt(1 - z * z);
        const a = i * Math.PI * (3 - Math.sqrt(5));
        return [10 * r * Math.cos(a), 10 * r * Math.sin(a), 10 * z];
      }),
    );
    const edge = Math.cos((3 * Math.PI) / 180);
    const light = (v: typeof ship) => {
      let sum = 0;
      for (let i = 0; i < n; i++) {
        const s = seeStar(even, i, v);
        if (s.dir[2] >= edge) sum += 10 ** (-0.4 * s.mag);
      }
      return sum;
    };
    const base = light({ ...rest, dp: false });
    for (const ab of [true, false])
      for (const bm of [true, false]) {
        const v = { ...ship, dp: false, ab, bm };
        const ratio = light(v) / base / readings(even, v).ahead.brightness;
        expect(ratio, `ab ${ab} bm ${bm}`).toBeGreaterThan(0.94);
        expect(ratio, `ab ${ab} bm ${bm}`).toBeLessThan(1.06);
      }
  });

  it("speeds run from rest to 99.9% of c, kept as the gap 1 − β", () => {
    for (const s of SPEED_STOPS) expect(fromGap(toGap(s))).toBe(s);
    expect(toGap(0)).toBe(SPECS.gp.max);
    expect(toGap(999)).toBe(SPECS.gp.min);
  });

  it("the view turns right, and the circles follow", () => {
    expect(project(0, 0, 1, 0)).toEqual([0, 0]);
    expect(project(0, 0, -1, 0)).toBeNull();
    const [x] = project(1, 0, 0, Math.PI / 2)!;
    expect(x).toBeCloseTo(0, 12);
    expect(project(1, 0, 1, 0)![0]).toBeGreaterThan(0);
    expect(ring(1, 0)).toHaveLength(48);
    expect(ring(-1, 0)).toBeNull();
    expect(ring(-1, Math.PI)).toHaveLength(48);
  });

  it("Orion shrinks from the ship and is not drawn when looking behind", () => {
    const reach = (v: typeof ship) =>
      Math.max(...figure(cat, v).flat().map(Math.abs));
    expect(figure(cat, rest)).toHaveLength(10);
    expect(reach(ship)).toBeLessThan(reach(rest) / 4);
    expect(figure(cat, scene(0, { ...P, lk: 180 }, 0))).toHaveLength(0);
  });
});

describe("web/scenarios/starflight-flight", () => {
  it("flies 5 years of star time per second, and both frames share the place", () => {
    expect(scene(DURATION, P, 1).flown).toBeCloseTo(54, 9);
    expect(scene(DURATION, P, 0).flown).toBeCloseTo(54, 9);
    expect(scene(DURATION, { ...P, gp: 1 }, 1).flown).toBe(0);
    // While the frame switches, the picture is the true one at a share of the speed.
    expect(scene(0, P, 0.5).gap).toBeCloseTo(0.55, 12);
    expect(scene(0, P, 0).gap).toBe(1);
    expect(scene(0, P, 1).gap).toBe(0.1);
  });

  it("a nearby star brightens by the inverse square, and passes behind", () => {
    const near = sky([0, 3, 20]);
    const v = (flown: number) => ({ ...rest, flown });
    const mag = seeStar(near, 0, v(10)).mag;
    expect(10 ** (0.4 * (3 - mag))).toBeCloseTo(409 / 109, 5);
    expect(seeStar(near, 0, v(10)).dir[2]).toBeGreaterThan(0);
    expect(seeStar(near, 0, v(30)).dir[2]).toBeLessThan(0);
  });
});

describe("web/scenarios/starflight-renderer", () => {
  it("drops a quarter of the stars at a time under 50 fps, never below 1,500", () => {
    expect(nextCount(8920, 16.7)).toBe(8920);
    expect(nextCount(8920, 20)).toBe(8920);
    expect(nextCount(8920, 20.1)).toBe(6690);
    expect(nextCount(1600, 40)).toBe(MIN_STARS);
    expect(nextCount(MIN_STARS, 40)).toBe(MIN_STARS);
    // A catalogue already smaller than the floor never grows.
    expect(nextCount(100, 40)).toBe(100);
  });

  it("fewer stars leave out the faintest, and only what is on screen is drawn", () => {
    const dots: number[][] = [];
    drawStars(cat, rest, cat.count, (...d) => dots.push(d));
    expect(dots.length).toBeGreaterThan(500);
    for (const [x, y, size, alpha] of dots) {
      expect(Math.abs(x!) <= 1 && Math.abs(y!) <= 1).toBe(true);
      expect(size! >= 1 && size! <= 8).toBe(true);
      expect(alpha! > 0 && alpha! <= 1).toBe(true);
    }
    const few: number[][] = [];
    drawStars(cat, rest, 1500, (...d) => few.push(d));
    expect(few).toEqual(dots.slice(0, few.length));
    expect(few.length).toBeLessThan(dots.length);
    expect([dotSize(6.5), dotSize(9), dotSize(-30)]).toEqual([1, 1, 8]);
  });
});

describe("web/scenarios/starflight-access", () => {
  it("every control survives the link, and bad values fall back to the defaults", () => {
    const params: Params = { gp: 0.001, ab: 0, dp: 1, bm: 0, lk: 135, kn: 0 };
    const state = {
      flow: { step: "explore", answer: 2 },
      frame: 1,
      rate: 0.5,
      t: 3.25,
      params,
    } as const;
    const q = encodeLab<Params>(state, SPECS);
    expect(decodeLab<Params>(q, SPECS, FRAMES)).toEqual(state);
    expect(
      decodeLab<Params>("?v=1&gp=0&ab=2&lk=181&kn=x&f=2", SPECS, FRAMES),
    ).toMatchObject({ params: P, frame: 0 });
  });
});
