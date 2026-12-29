"use client";

import { THEMES } from "@/lib/themes";
import { Icon } from "./icon";
import { setTheme, useTheme } from "./use-theme";

export function ThemePicker() {
  const theme = useTheme();
  return (
    <>
      <button type="button" popoverTarget="themes" className="icon-button" aria-label="Change colours" data-tip="Change colours">
        <Icon name="theme" />
      </button>
      <fieldset id="themes" popover="auto" className="themes">
        <legend>Colours</legend>
        {THEMES.map((t) => (
          <label key={t.id} data-theme={t.id}>
            <input type="radio" name="theme" value={t.id} checked={t.id === theme} onChange={() => setTheme(t.id)} />
            {t.name}
          </label>
        ))}
      </fieldset>
    </>
  );
}
