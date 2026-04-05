export const DEFAULT_APP_PREFERENCES = Object.freeze({
  theme: "obsidian",
  language: "en-uk",
  currency: "usd",
});

export const DEFAULT_NOTIFICATION_PREFS = Object.freeze({
  email: true,
  push: true,
  billing: true,
});

const APP_PREFERENCES_KEY = "app_preferences";
const NOTIFICATION_PREFERENCES_KEY = "notification_preferences";

const parseJson = (value, fallback) => {
  if (!value) return fallback;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export const loadAppPreferences = () => {
  if (typeof window === "undefined") return { ...DEFAULT_APP_PREFERENCES };
  const parsed = parseJson(localStorage.getItem(APP_PREFERENCES_KEY), DEFAULT_APP_PREFERENCES);
  return { ...DEFAULT_APP_PREFERENCES, ...parsed };
};

export const saveAppPreferences = (value) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    APP_PREFERENCES_KEY,
    JSON.stringify({ ...DEFAULT_APP_PREFERENCES, ...(value || {}) })
  );
};

export const loadNotificationPrefs = () => {
  if (typeof window === "undefined") return { ...DEFAULT_NOTIFICATION_PREFS };
  const parsed = parseJson(
    localStorage.getItem(NOTIFICATION_PREFERENCES_KEY),
    DEFAULT_NOTIFICATION_PREFS
  );
  return { ...DEFAULT_NOTIFICATION_PREFS, ...parsed };
};

export const saveNotificationPrefs = (value) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    NOTIFICATION_PREFERENCES_KEY,
    JSON.stringify({ ...DEFAULT_NOTIFICATION_PREFS, ...(value || {}) })
  );
};

const resolveTheme = (mode) => {
  if (mode !== "system") return mode || "obsidian";
  if (typeof window === "undefined") return "obsidian";
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "ethereal"
    : "obsidian";
};

export const applyTheme = (mode) => {
  if (typeof window === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = resolveTheme(mode);
  root.dataset.themeMode = mode || "obsidian";
};

export const applyThemeFromStoredPreference = () => {
  const prefs = loadAppPreferences();
  applyTheme(prefs.theme);
};

