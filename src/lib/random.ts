export function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Shuffled so that a dot travels to an unrelated place when the picture changes. */
export function shuffleDots(dots: Float32Array, random: () => number) {
  for (let n = dots.length / 3 - 1; n > 0; n--) {
    const m = Math.floor(random() * (n + 1));
    for (let k = 0; k < 3; k++) [dots[n * 3 + k], dots[m * 3 + k]] = [dots[m * 3 + k], dots[n * 3 + k]];
  }
  return dots;
}
