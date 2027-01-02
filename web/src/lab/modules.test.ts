import { describe, expect, it } from "vitest";
import { LAB_MODULE_IDS, shippedModules } from "./modules";

describe("web/scenarios/lab-3c-public", () => {
  it("the trail lists the seven modules in order, numbered 1 to 7", () => {
    expect(shippedModules().map((mod) => mod.id)).toEqual([...LAB_MODULE_IDS]);
    expect(shippedModules().map((mod) => mod.n)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
});
