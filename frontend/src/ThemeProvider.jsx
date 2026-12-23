import { useCallback, useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { ThemeContext, readTheme, saveTheme } from "./theme.js";

export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => readTheme());

  useEffect(() => {
    document.documentElement.dataset.mode = theme;
  }, [theme]);

  const toggle = useCallback(
    (event) => {
      const next = theme === "dark" ? "light" : "dark";
      const root = document.documentElement;
      const apply = () => {
        root.dataset.mode = next;
        saveTheme(next);
        flushSync(() => setTheme(next));
      };

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!document.startViewTransition || reduce) {
        apply();
        return;
      }

      // Start the circle at the centre of the clicked button.
      const box = event.currentTarget.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      root.style.setProperty("--reveal-x", `${x}px`);
      root.style.setProperty("--reveal-y", `${y}px`);
      root.style.setProperty("--reveal-r", `${r}px`);
      document.startViewTransition(apply);
    },
    [theme],
  );

  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}