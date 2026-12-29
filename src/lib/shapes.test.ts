import { describe, expect, it } from "vitest";
import { SHAPES, drawShape, type ShapeId } from "./shapes";

const ids = Object.keys(SHAPES) as ShapeId[];
const accents = (dots: Float32Array) => Array.from({ length: dots.length / 3 }, (_, i) => dots[i * 3 + 2]).filter((z) => z < 0).length;

describe("drawShape", () => {
  it.each(ids)("%s uses every dot and stays in the frame", (id) => {
    const dots = drawShape(id, 3000);
    for (let i = 0; i < 3000; i++) {
      expect(Math.abs(dots[i * 3])).toBeLessThan(1);
      expect(Math.abs(dots[i * 3 + 1])).toBeLessThan(1);
      expect(Math.abs(dots[i * 3 + 2])).toBeGreaterThan(0.2);
    }
  });

  it("marks only the filled-in steps in the accent colour", () => {
    expect(accents(drawShape("walks-lost", 3000))).toBe(0);
    expect(accents(drawShape("walks-filled", 3000))).toBeGreaterThan(300);
  });

  it("puts a collapsed generator's images in two of the eight circles", () => {
    const dots = drawShape("modes-collapsed", 6000);
    const sectors = new Set<number>();
    for (let i = 0; i < 6000; i++) {
      if (dots[i * 3 + 2] >= 0) continue;
      const turn = Math.atan2(dots[i * 3 + 1], dots[i * 3]) / (Math.PI * 2);
      sectors.add(Math.floor(((turn + 1) % 1) * 8));
    }
    expect(sectors.size).toBe(2);
  });

  it("draws the same picture every time", () => {
    expect(drawShape("grouped", 500)).toEqual(drawShape("grouped", 500));
  });
});
