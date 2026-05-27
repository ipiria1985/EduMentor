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

/** Returns the googtrans cookie value, e.g. "/hr/en" */
export function getGoogtransCookie(): string | null {
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

/** Applies Google Translate for the given language name (Croatian display name).
 *  Saves to localStorage so we don't reload on every mount. */
export function applyPageLanguage(languageName: string | null | undefined): void {
  const langCode = languageName ? (LANGUAGE_TO_GOOGLE_CODE[languageName] ?? "hr") : "hr";
  const lastApplied = localStorage.getItem(STORAGE_KEY) ?? "hr";

  if (lastApplied === langCode) return; // already applied, nothing to do

  localStorage.setItem(STORAGE_KEY, langCode);

  if (langCode === "hr") {
    // Remove translation cookies
    const clearCookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/`;
    document.cookie = clearCookie;
    document.cookie = `${clearCookie}; domain=${window.location.hostname}`;
  } else {
    const value = `/hr/${langCode}`;
    document.cookie = `googtrans=${value}; path=/`;
    document.cookie = `googtrans=${value}; path=/; domain=${window.location.hostname}`;
  }

  window.location.reload();
}

/** Returns the currently applied language code (from localStorage) */
export function getAppliedLangCode(): string {
  return localStorage.getItem(STORAGE_KEY) ?? "hr";
}

/** Resets to Croatian */
export function resetToDefaultLanguage(): void {
  localStorage.setItem(STORAGE_KEY, "hr");
  const clearCookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/`;
  document.cookie = clearCookie;
  document.cookie = `${clearCookie}; domain=${window.location.hostname}`;
  window.location.reload();
}
