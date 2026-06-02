import { createContext, useContext, useState, useEffect, useCallback } from "react";

export type FontSize = "small" | "normal" | "large" | "larger";

export interface A11ySettings {
  fontSize: FontSize;
  highContrast: boolean;
  negativeContrast: boolean;
  dyslexiaFont: boolean;
  textSpacing: boolean;
  reduceMotion: boolean;
  highlightLinks: boolean;
}

const DEFAULTS: A11ySettings = {
  fontSize: "normal",
  highContrast: false,
  negativeContrast: false,
  dyslexiaFont: false,
  textSpacing: false,
  reduceMotion: false,
  highlightLinks: false,
};

const STORAGE_KEY = "edumentor-a11y";

function load(): A11ySettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) as Partial<A11ySettings> };
  } catch (_) {}
  return { ...DEFAULTS };
}

function applyToDOM(s: A11ySettings) {
  const cl = document.documentElement.classList;
  const map: Record<string, boolean> = {
    "a11y-font-small": s.fontSize === "small",
    "a11y-font-large": s.fontSize === "large",
    "a11y-font-larger": s.fontSize === "larger",
    "a11y-high-contrast": s.highContrast,
    "a11y-negative-contrast": s.negativeContrast,
    "a11y-dyslexia": s.dyslexiaFont,
    "a11y-text-spacing": s.textSpacing,
    "a11y-reduce-motion": s.reduceMotion,
    "a11y-highlight-links": s.highlightLinks,
  };
  for (const [cls, active] of Object.entries(map)) {
    cl.toggle(cls, active);
  }
}

interface A11yContextValue {
  settings: A11ySettings;
  set: <K extends keyof A11ySettings>(key: K, value: A11ySettings[K]) => void;
  reset: () => void;
  anyActive: boolean;
}

const A11yContext = createContext<A11yContextValue | null>(null);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<A11ySettings>(load);

  useEffect(() => {
    applyToDOM(settings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const set = useCallback(<K extends keyof A11ySettings>(key: K, value: A11ySettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const reset = useCallback(() => {
    setSettings({ ...DEFAULTS });
  }, []);

  const anyActive =
    settings.fontSize !== "normal" ||
    settings.highContrast ||
    settings.negativeContrast ||
    settings.dyslexiaFont ||
    settings.textSpacing ||
    settings.reduceMotion ||
    settings.highlightLinks;

  return (
    <A11yContext.Provider value={{ settings, set, reset, anyActive }}>
      {children}
    </A11yContext.Provider>
  );
}

export function useA11y() {
  const ctx = useContext(A11yContext);
  if (!ctx) throw new Error("useA11y must be used within AccessibilityProvider");
  return ctx;
}
