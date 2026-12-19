import { describe, expect, it } from "vitest";
import { calculatePriority } from "../src/requests/priority-score.js";

describe("calculatePriority", () => {
  it("returns a deterministic capped breakdown", () => {
    const score = calculatePriority(5, 3, "2026-10-01T00:00:00Z", new Date("2026-12-01T00:00:00Z"));
    expect(score).toEqual({ severity: 50, safetyImpact: 45, age: 30, total: 125, band: "Critical" });
  });
});
