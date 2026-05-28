/** Maps Croatian language display names → Google Translate language codes */
export const LANGUAGE_TO_GOOGLE_CODE: Record<string, string> = {
  "Engleski": "en",
  "Hrvatski": "hr",
  "Srpski": "sr",
  "Bosanski": "bs",
  "Slovenački": "sl",
  "Makedonski": "mk",
  "Crnogorski": "sr",
  "Albanski": "sq",
  "Bugarski": "bg",
  "Rumunjski": "ro",
  "Mađarski": "hu",
  "Češki": "cs",
  "Slovački": "sk",
  "Poljski": "pl",
  "Njemački": "de",
  "Francuski": "fr",
  "Španjolski": "es",
  "Talijanski": "it",
  "Portugalski": "pt",
  "Nizozemski": "nl",
  "Grčki": "el",
  "Turski": "tr",
  "Arapski": "ar",
  "Hebrejski": "iw",
  "Perzijski": "fa",
  "Kineski": "zh-CN",
  "Japanski": "ja",
  "Korejski": "ko",
  "Hindski": "hi",
  "Bengalski": "bn",
  "Urdu": "ur",
  "Indonezijski": "id",
  "Malajski": "ms",
  "Tajlandski": "th",
  "Vijetnamski": "vi",
  "Ruski": "ru",
  "Ukrajinski": "uk",
  "Bjeloruski": "be",
  "Kazaški": "kk",
  "Gruzijski": "ka",
  "Armenski": "hy",
  "Azerbajdžanski": "az",
  "Uzbekistanski": "uz",
  "Švedski": "sv",
  "Norveški": "no",
  "Danski": "da",
  "Finski": "fi",
  "Islandski": "is",
  "Litavski": "lt",
  "Latvijski": "lv",
  "Estonski": "et",
  "Katalonski": "ca",
  "Galicijski": "gl",
  "Baskijski": "eu",
  "Svahili": "sw",
  "Amharski": "am",
  "Joruba": "yo",
  "Hausa": "ha",
  "Ostali": "en",
};

const STORAGE_KEY = "pu-applied-lang";

/** Returns the currently applied language code (from localStorage) */
export function getAppliedLangCode(): string {
  return localStorage.getItem(STORAGE_KEY) ?? "hr";
}

/** Polls until window.doGTranslate is available, then calls fn */
function waitForDoGTranslate(fn: () => void, maxMs = 10000): void {
  const start = Date.now();
  const poll = () => {
    if (typeof (window as any).doGTranslate === "function") {
      fn();
    } else if (Date.now() - start < maxMs) {
      setTimeout(poll, 200);
    }
  };
  setTimeout(poll, 0);
}

/** Sets the googtrans cookie so the language persists across page loads */
function setGoogtransCookie(langCode: string): void {
  const clearStr = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/`;
  if (langCode === "hr") {
    document.cookie = clearStr;
    document.cookie = `${clearStr}; domain=${window.location.hostname}`;
  } else {
    const val = `/hr/${langCode}`;
    document.cookie = `googtrans=${val}; path=/`;
    document.cookie = `googtrans=${val}; path=/; domain=${window.location.hostname}`;
  }
}

/**
 * Applies Google Translate for the given Croatian language display name.
 * Uses doGTranslate() directly — NO page reload.
 */
export function applyPageLanguage(languageName: string | null | undefined): void {
  const langCode = languageName
    ? (LANGUAGE_TO_GOOGLE_CODE[languageName] ?? "hr")
    : "hr";

  const lastApplied = localStorage.getItem(STORAGE_KEY) ?? "hr";
  if (lastApplied === langCode) return; // already applied, nothing to do

  localStorage.setItem(STORAGE_KEY, langCode);
  setGoogtransCookie(langCode);

  // Trigger translation directly — no reload needed
  waitForDoGTranslate(() => {
    (window as any).doGTranslate(`hr|${langCode}`);
  });
}

/** Resets to Croatian without page reload */
export function resetToDefaultLanguage(): void {
  localStorage.setItem(STORAGE_KEY, "hr");
  setGoogtransCookie("hr");

  waitForDoGTranslate(() => {
    (window as any).doGTranslate("hr|hr");
  });
}
