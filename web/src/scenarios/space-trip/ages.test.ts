import { describe, expect, it } from "vitest";
import { ageBucket } from "./ages";

describe("ageBucket", () => {
  it.each([
    [0, "child"],
    [12.9, "child"],
    [13, "young"],
    [29.9, "young"],
    [30, "adult"],
    [59.9, "adult"],
    [60, "senior"],
    [2_537_020, "senior"],
  ] as const)("%d → %s", (age, bucket) => expect(ageBucket(age)).toBe(bucket));
});
