"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_APP_PREFERENCES,
  applyTheme,
  loadAppPreferences,
  saveAppPreferences,
} from "@/lib/preferences";

const AppPreferencesContext = createContext(null);

export function AppPreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(() => loadAppPreferences() || DEFAULT_APP_PREFERENCES);

  useEffect(() => {
    applyTheme(preferences.theme);
    saveAppPreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    if (preferences.theme !== "system") return undefined;
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => applyTheme("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [preferences.theme]);

  const value = useMemo(
    () => ({
      preferences,
      updatePreferences: (patch) =>
        setPreferences((prev) => ({ ...prev, ...(patch || {}) })),
    }),
    [preferences]
  );

  return (
    <AppPreferencesContext.Provider value={value}>
      {children}
    </AppPreferencesContext.Provider>
  );
}

export function useAppPreferences() {
  const ctx = useContext(AppPreferencesContext);
  if (!ctx) {
    throw new Error("useAppPreferences must be used within AppPreferencesProvider");
  }
  return ctx;
}
