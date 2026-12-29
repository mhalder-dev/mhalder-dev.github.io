import { mulberry32, shuffleDots } from "./random";

/**
 * Turns a picture into `count` dots, denser and larger where it is brighter, or where it is
 * darker when `inkIsDark` (dark dots on a light page would otherwise show a negative).
 * Returns x, y (y up, picture height = 2) and a 0..1 strength for each dot.
 */
export function sampleDots(rgba: Uint8ClampedArray, width: number, height: number, count: number, inkIsDark = false): Float32Array {
  const total = new Float64Array(width * height + 1);
  const ink = new Float32Array(width * height);
  for (let i = 0; i < ink.length; i++) {
    const a = rgba[i * 4 + 3] / 255;
    const light = (rgba[i * 4] * 0.3 + rgba[i * 4 + 1] * 0.59 + rgba[i * 4 + 2] * 0.11) / 255;
    ink[i] = a * (inkIsDark ? 1 - light : light);
    total[i + 1] = total[i] + a * (0.05 + ink[i] ** 1.5);
  }
  const random = mulberry32(7);
  const out = new Float32Array(count * 3);
  const sum = total[ink.length];
  let p = 0;
  for (let n = 0; n < count; n++) {
    const goal = ((n + random()) / count) * sum;
    while (p < ink.length - 1 && total[p + 1] < goal) p++;
    out[n * 3] = (((p % width) + random() - width / 2) / height) * 2;
    out[n * 3 + 1] = 1 - ((Math.floor(p / width) + random()) / height) * 2;
    out[n * 3 + 2] = ink[p];
  }
  return shuffleDots(out, random);
}
