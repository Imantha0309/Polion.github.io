"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/store/theme";

export type ResolvedTheme = "light" | "dark";

export function useDarkMode(): ResolvedTheme {
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
  }, [theme]);

  return theme;
}
