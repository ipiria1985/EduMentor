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

let _pendingLangCode: string | null = null;
let _widgetReady = false;

/** Called once by the translation hook after widget initializes */
export function onGoogleTranslateReady(): void {
  _widgetReady = true;
  if (_pendingLangCode !== null) {
    _callDoGTranslate(_pendingLangCode);
    _pendingLangCode = null;
  }
}

function _callDoGTranslate(langCode: string): void {
  const fn = (window as any).doGTranslate;
  if (typeof fn === "function") {
    fn(`hr|${langCode}`);
  }
}

/**
 * Applies Google Translate for the given Croatian language display name.
 * Uses doGTranslate() only — NO cookies, NO page reload.
 * Cookies caused Google Translate to auto-reload the page (white screen).
 */
export function applyPageLanguage(languageName: string | null | undefined): void {
  const langCode = languageName
    ? (LANGUAGE_TO_GOOGLE_CODE[languageName] ?? "hr")
    : "hr";

  const lastApplied = localStorage.getItem(STORAGE_KEY) ?? "hr";
  if (lastApplied === langCode) return;

  localStorage.setItem(STORAGE_KEY, langCode);

  if (_widgetReady) {
    _callDoGTranslate(langCode);
  } else {
    // Widget not ready yet — store and apply once it initializes
    _pendingLangCode = langCode;
  }
}

/** Resets to Croatian */
export function resetToDefaultLanguage(): void {
  localStorage.setItem(STORAGE_KEY, "hr");
  _pendingLangCode = null;
  if (_widgetReady) {
    _callDoGTranslate("hr");
  }
}
