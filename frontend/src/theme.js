import { createContext, useContext } from "react";

export const ThemeContext = createContext({ theme: "dark", toggle() {} });

export function useTheme() {
  return useContext(ThemeContext);
}

const KEY = "phishquest.theme";

export function readTheme() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    /* storage unavailable, fall through to the default */
  }
  return "dark";
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* storage unavailable, the choice lasts for this visit only */
  }
}
