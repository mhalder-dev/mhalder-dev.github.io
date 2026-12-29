export const THEMES = [
  { id: "blue", name: "Blue", light: false },
  { id: "night", name: "Night", light: false },
  { id: "brick", name: "Brick", light: false },
  { id: "sky", name: "Sky", light: true },
  { id: "paper", name: "Paper", light: true },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];
export const DEFAULT_THEME: ThemeId = "blue";
export const THEME_KEY = "look";

export const asTheme = (value: unknown): ThemeId => THEMES.find((t) => t.id === value)?.id ?? DEFAULT_THEME;

/** Runs before the first paint so a saved colour never flashes. */
export const themeScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(${JSON.stringify(THEMES.map((t) => t.id))}.indexOf(t)>-1)document.documentElement.dataset.theme=t}catch(e){}`;
