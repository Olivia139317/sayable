"use client";

import { useEffect, useState } from "react";
import { Theme, THEMES } from "@/lib/themes";

const THEME_KEY = "sayable_theme";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>("indigo");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem(THEME_KEY) as Theme;
    if (savedTheme && THEMES.some((t) => t.name === savedTheme)) {
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
  }, []);

  const changeTheme = (newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem(THEME_KEY, newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  return {
    theme,
    changeTheme,
    mounted,
  };
}
