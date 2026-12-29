import { describe, expect, it } from "vitest";
import { sampleDots } from "./sample";

const picture = (width: number, height: number, at: (x: number, y: number) => [number, number]) => {
  const px = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const [light, alpha] = at(x, y);
      px.set([light, light, light, alpha], (y * width + x) * 4);
    }
  return px;
};

describe("sampleDots", () => {
  it("puts no dots on transparent pixels", () => {
    const dots = sampleDots(picture(40, 40, (x) => [200, x < 20 ? 255 : 0]), 40, 40, 500);
    for (let i = 0; i < 500; i++) expect(dots[i * 3]).toBeLessThanOrEqual(0);
  });

  it("puts more dots where the picture is brighter", () => {
    const dots = sampleDots(picture(40, 40, (_, y) => [y < 20 ? 250 : 60, 255]), 40, 40, 1000);
    const top = Array.from({ length: 1000 }, (_, i) => dots[i * 3 + 1]).filter((y) => y > 0).length;
    expect(top).toBeGreaterThan(700);
  });

  it("puts more dots where the picture is darker when the dots themselves are dark", () => {
    const dots = sampleDots(picture(40, 40, (_, y) => [y < 20 ? 250 : 60, 255]), 40, 40, 1000, true);
    const bottom = Array.from({ length: 1000 }, (_, i) => dots[i * 3 + 1]).filter((y) => y < 0).length;
    expect(bottom).toBeGreaterThan(700);
  });

  it("keeps every dot inside the picture", () => {
    const dots = sampleDots(picture(30, 60, () => [255, 255]), 30, 60, 400);
    for (let i = 0; i < 400; i++) {
      expect(Math.abs(dots[i * 3])).toBeLessThanOrEqual(0.5);
      expect(Math.abs(dots[i * 3 + 1])).toBeLessThanOrEqual(1);
    }
  });
});
