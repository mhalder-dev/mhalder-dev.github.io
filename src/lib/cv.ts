export type CvKind = "academic" | "industry";

export const SECTIONS = {
  academic: {
    summary: "Research interest",
    education: "Education",
    papers: "Publications",
    teaching: "Teaching",
    work: "Industry experience",
    award: "Award",
    skills: "Technical skills",
    references: "References",
  },
  industry: {
    summary: "Summary",
    work: "Experience",
    projects: "Projects",
    skills: "Skills",
    education: "Education",
    papers: "Research",
  },
} as const;

export type CvOptions = { hidden: string[]; seeking: string; phone: string; emails: string[] };

/** What the ready-made PDF contains. Referees and private details are only added in your own browser. */
export const defaults = (kind: CvKind): CvOptions => ({
  hidden: kind === "academic" ? ["references"] : ["projects"],
  seeking: "",
  phone: "",
  emails: ["", ""],
});

export const isDefault = (kind: CvKind, o: CvOptions) => JSON.stringify(o) === JSON.stringify(defaults(kind));

export const pdfName = (kind: CvKind) => `Mithun_Halder_${kind === "academic" ? "Academic" : "Industry"}_CV.pdf`;

/** Saved options come from an earlier visit, so anything unexpected in them is ignored. */
export function parseOptions(kind: CvKind, saved: string | null): CvOptions {
  const base = defaults(kind);
  if (!saved) return base;
  try {
    const o = JSON.parse(saved) as Partial<Record<keyof CvOptions, unknown>>;
    const text = (v: unknown) => (typeof v === "string" ? v : "");
    return {
      hidden: Array.isArray(o.hidden) ? Object.keys(SECTIONS[kind]).filter((s) => (o.hidden as unknown[]).includes(s)) : base.hidden,
      seeking: text(o.seeking),
      phone: text(o.phone),
      emails: Array.isArray(o.emails) ? base.emails.map((_, i) => text((o.emails as unknown[])[i])) : base.emails,
    };
  } catch {
    return base;
  }
}
