import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { createThemeManager, getSystemTheme } from "./themeManager.mjs";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export const useDarkMode = () => {
  const [theme, setTheme] = useState("dark");
  const themeRef = useRef("dark");
  const managerRef = useRef(null);

  const updateTheme = mode => {
    themeRef.current = mode;
    setTheme(mode);
  };

  useIsomorphicLayoutEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const manager = createThemeManager(window, updateTheme);
    managerRef.current = manager;

    return () => {
      manager.cleanup();
      managerRef.current = null;
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme = themeRef.current === "dark" ? "light" : "dark";
    managerRef.current?.setTheme(nextTheme);
  };

  const clearThemePreference = () => {
    if (managerRef.current) {
      managerRef.current.clearThemePreference();
    } else if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem("theme");
      } catch {
        // Keep SSR and restricted-browser behavior safe.
      }
      updateTheme(getSystemTheme(window));
    }
  };

  return [theme, toggleTheme, clearThemePreference];
};