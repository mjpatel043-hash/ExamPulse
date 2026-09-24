import { SprintSession } from "./types";

const SESSION_KEY = "sprint_notes_active_session";
const THEME_KEY = "sprint_notes_theme";
const API_KEY_STORAGE = "sprint_notes_gemini_key";

export function getStoredSession(): SprintSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error("Failed to load session from localStorage", e);
    return null;
  }
}

export function saveStoredSession(session: SprintSession): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch (e) {
    console.error("Failed to save session to localStorage", e);
  }
}

export function clearStoredSession(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (e) {
    console.error("Failed to clear session", e);
  }
}

export function getStoredTheme(): "notebook" | "chalkboard" {
  if (typeof window === "undefined") return "notebook";
  try {
    const theme = localStorage.getItem(THEME_KEY);
    return theme === "chalkboard" ? "chalkboard" : "notebook";
  } catch {
    return "notebook";
  }
}

export function setStoredTheme(theme: "notebook" | "chalkboard"): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (e) {
    console.error("Failed to save theme", e);
  }
}

export function getStoredApiKey(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(API_KEY_STORAGE);
  } catch {
    return null;
  }
}

export function setStoredApiKey(key: string): void {
  if (typeof window === "undefined") return;
  try {
    if (!key.trim()) {
      localStorage.removeItem(API_KEY_STORAGE);
    } else {
      localStorage.setItem(API_KEY_STORAGE, key.trim());
    }
  } catch (e) {
    console.error("Failed to save API key", e);
  }
}
