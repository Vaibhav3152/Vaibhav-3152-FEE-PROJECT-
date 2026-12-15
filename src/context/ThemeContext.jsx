import { createContext, useContext, useEffect, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { DEFAULT_WALLPAPER, sanitizeWallpaper } from "../config/wallpapers.js";

const ThemeContext = createContext(null);
const THEMES = ["dark", "light", "system"];
const DARK_QUERY = "(prefers-color-scheme: dark)";

function systemPrefersDark() {
  return typeof window !== "undefined" && window.matchMedia ? window.matchMedia(DARK_QUERY).matches : true;
}

export function ThemeProvider({ children }) {
  const [storedTheme, setTheme] = useLocalStorage("nebula-theme", "dark");
  const [storedWallpaper, setWallpaper] = useLocalStorage("nebula-wallpaper", DEFAULT_WALLPAPER);
  const [systemDark, setSystemDark] = useState(systemPrefersDark);

  const theme = THEMES.includes(storedTheme) ? storedTheme : "dark"; // never trust localStorage
  const wallpaper = sanitizeWallpaper(storedWallpaper);
  const resolvedTheme = theme === "system" ? (systemDark ? "dark" : "light") : theme;

  useEffect(() => {
    if (!window.matchMedia) return;
    const query = window.matchMedia(DARK_QUERY);
    const onChange = (e) => setSystemDark(e.matches);
    query.addEventListener?.("change", onChange);
    return () => query.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", resolvedTheme);
  }, [resolvedTheme]);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, wallpaper, setWallpaper }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
