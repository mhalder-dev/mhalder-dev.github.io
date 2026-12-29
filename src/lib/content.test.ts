import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COURSES, NAME, PAPERS, PROJECTS, STACK, TOPICS, WORK } from "./content";
import LOGOS from "./logos.json";
import { SHAPES, isPicture, type Shape } from "./shapes";
import { SLIDES } from "./slides";
import { THEMES } from "./themes";

const shapes: Shape[] = [...TOPICS, ...WORK, ...PROJECTS, ...COURSES, ...SLIDES].map((x) => x.shape);

describe("content", () => {
  it.each([...new Set(shapes)])("has a picture for %s", (shape) => {
    expect(isPicture(shape) ? existsSync(`public${shape}`) : shape in SHAPES).toBe(true);
  });

  it("shows every paper under exactly one research topic", () => {
    const shown = TOPICS.flatMap((t) => t.papers.map((p) => p.doi)).sort();
    expect(shown).toEqual(Object.values(PAPERS).map((p) => p.doi).sort());
  });

  it("lists Mithun as an author of every paper, newest first", () => {
    const papers = Object.values(PAPERS);
    for (const p of papers) expect(p.authors).toContain(NAME);
    expect(papers.map((p) => p.year)).toEqual(papers.map((p) => p.year).sort((a, b) => b - a));
  });

  it("has a logo for every tool", () => {
    for (const name of STACK.flatMap((g) => g.items)) expect(LOGOS).toHaveProperty([name]);
  });

  it("gives every slide its own id", () => {
    expect(new Set(SLIDES.map((s) => s.id)).size).toBe(SLIDES.length);
  });

  it("keeps phone numbers and referees' addresses out of the public site", () => {
    for (const file of ["src/lib/content.ts", "src/lib/slides.tsx", "src/lib/cv.ts", "src/components/cv.tsx"]) {
      const text = readFileSync(file, "utf8");
      expect(text).not.toMatch(/\+?880[\s\d-]{8,}/);
      expect(text).not.toMatch(/@[\w.]+\.ac\.bd|@seu\.edu/);
    }
  });
});

describe("themes", () => {
  it.each(THEMES)("$name is defined in the stylesheet", ({ id }) => {
    expect(readFileSync("src/app/globals.css", "utf8")).toContain(`[data-theme="${id}"]`);
  });
});
