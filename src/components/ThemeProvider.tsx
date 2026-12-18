"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type ThemeCtx = { isDark: boolean; toggleDark: () => void };
const Ctx = createContext<ThemeCtx>({ isDark: false, toggleDark: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);

  // Relit le choix sauvegardé (le serveur ne le connaît pas)
  useEffect(() => {
    try {
      if (localStorage.getItem("theme") === "dark") setIsDark(true);
    } catch {}
  }, []);

  function toggleDark() {
    setIsDark((d) => {
      try { localStorage.setItem("theme", d ? "light" : "dark"); } catch {}
      return !d;
    });
  }

  return (
    <Ctx.Provider value={{ isDark, toggleDark }}>
      <div className={isDark ? "dark" : ""}>{children}</div>
    </Ctx.Provider>
  );
}

export const useTheme = () => useContext(Ctx);
