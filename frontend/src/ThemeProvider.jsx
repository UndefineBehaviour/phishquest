import { useCallback, useEffect, useMemo, useState } from "react";
import { ThemeContext, readTheme, saveTheme } from "./theme.js";

export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => readTheme());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggle = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    saveTheme(next);
    setTheme(next);
  }, [theme]);

  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
