export interface LanguageOption {
  name: string;   // Croatian display name
  code: string;   // Google Translate language code
  flag: string;   // Flag emoji
  abbr: string;   // Short abbreviation shown in UI
}

/** All supported languages with flags and abbreviations */
export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { name: "Hrvatski",       code: "hr",    flag: "🇭🇷", abbr: "HR" },
  { name: "Engleski",       code: "en",    flag: "🇬🇧", abbr: "EN" },
  { name: "Njemački",       code: "de",    flag: "🇩🇪", abbr: "DE" },
  { name: "Francuski",      code: "fr",    flag: "🇫🇷", abbr: "FR" },
  { name: "Španjolski",     code: "es",    flag: "🇪🇸", abbr: "ES" },
  { name: "Talijanski",     code: "it",    flag: "🇮🇹", abbr: "IT" },
  { name: "Portugalski",    code: "pt",    flag: "🇵🇹", abbr: "PT" },
  { name: "Nizozemski",     code: "nl",    flag: "🇳🇱", abbr: "NL" },
  { name: "Poljski",        code: "pl",    flag: "🇵🇱", abbr: "PL" },
  { name: "Češki",          code: "cs",    flag: "🇨🇿", abbr: "CS" },
  { name: "Slovački",       code: "sk",    flag: "🇸🇰", abbr: "SK" },
  { name: "Mađarski",       code: "hu",    flag: "🇭🇺", abbr: "HU" },
  { name: "Rumunjski",      code: "ro",    flag: "🇷🇴", abbr: "RO" },
  { name: "Bugarski",       code: "bg",    flag: "🇧🇬", abbr: "BG" },
  { name: "Grčki",          code: "el",    flag: "🇬🇷", abbr: "EL" },
  { name: "Švedski",        code: "sv",    flag: "🇸🇪", abbr: "SV" },
  { name: "Norveški",       code: "no",    flag: "🇳🇴", abbr: "NO" },
  { name: "Danski",         code: "da",    flag: "🇩🇰", abbr: "DA" },
  { name: "Finski",         code: "fi",    flag: "🇫🇮", abbr: "FI" },
  { name: "Islandski",      code: "is",    flag: "🇮🇸", abbr: "IS" },
  { name: "Litavski",       code: "lt",    flag: "🇱🇹", abbr: "LT" },
  { name: "Latvijski",      code: "lv",    flag: "🇱🇻", abbr: "LV" },
  { name: "Estonski",       code: "et",    flag: "🇪🇪", abbr: "ET" },
  { name: "Srpski",         code: "sr",    flag: "🇷🇸", abbr: "SR" },
  { name: "Bosanski",       code: "bs",    flag: "🇧🇦", abbr: "BS" },
  { name: "Slovenački",     code: "sl",    flag: "🇸🇮", abbr: "SL" },
  { name: "Makedonski",     code: "mk",    flag: "🇲🇰", abbr: "MK" },
  { name: "Crnogorski",     code: "sr",    flag: "🇲🇪", abbr: "ME" },
  { name: "Albanski",       code: "sq",    flag: "🇦🇱", abbr: "SQ" },
  { name: "Turski",         code: "tr",    flag: "🇹🇷", abbr: "TR" },
  { name: "Azerbajdžanski", code: "az",    flag: "🇦🇿", abbr: "AZ" },
  { name: "Uzbekistanski",  code: "uz",    flag: "🇺🇿", abbr: "UZ" },
  { name: "Kazaški",        code: "kk",    flag: "🇰🇿", abbr: "KK" },
  { name: "Gruzijski",      code: "ka",    flag: "🇬🇪", abbr: "KA" },
  { name: "Armenski",       code: "hy",    flag: "🇦🇲", abbr: "HY" },
  { name: "Ruski",          code: "ru",    flag: "🇷🇺", abbr: "RU" },
  { name: "Ukrajinski",     code: "uk",    flag: "🇺🇦", abbr: "UK" },
  { name: "Bjeloruski",     code: "be",    flag: "🇧🇾", abbr: "BE" },
  { name: "Arapski",        code: "ar",    flag: "🇸🇦", abbr: "AR" },
  { name: "Hebrejski",      code: "iw",    flag: "🇮🇱", abbr: "HE" },
  { name: "Perzijski",      code: "fa",    flag: "🇮🇷", abbr: "FA" },
  { name: "Urdu",           code: "ur",    flag: "🇵🇰", abbr: "UR" },
  { name: "Hindski",        code: "hi",    flag: "🇮🇳", abbr: "HI" },
  { name: "Bengalski",      code: "bn",    flag: "🇧🇩", abbr: "BN" },
  { name: "Indonezijski",   code: "id",    flag: "🇮🇩", abbr: "ID" },
  { name: "Malajski",       code: "ms",    flag: "🇲🇾", abbr: "MS" },
  { name: "Vijetnamski",    code: "vi",    flag: "🇻🇳", abbr: "VI" },
  { name: "Tajlandski",     code: "th",    flag: "🇹🇭", abbr: "TH" },
  { name: "Kineski",        code: "zh-CN", flag: "🇨🇳", abbr: "ZH" },
  { name: "Japanski",       code: "ja",    flag: "🇯🇵", abbr: "JA" },
  { name: "Korejski",       code: "ko",    flag: "🇰🇷", abbr: "KO" },
  { name: "Katalonski",     code: "ca",    flag: "🇪🇸", abbr: "CA" },
  { name: "Galicijski",     code: "gl",    flag: "🇪🇸", abbr: "GL" },
  { name: "Baskijski",      code: "eu",    flag: "🇪🇸", abbr: "EU" },
  { name: "Svahili",        code: "sw",    flag: "🇹🇿", abbr: "SW" },
  { name: "Amharski",       code: "am",    flag: "🇪🇹", abbr: "AM" },
  { name: "Joruba",         code: "yo",    flag: "🇳🇬", abbr: "YO" },
  { name: "Hausa",          code: "ha",    flag: "🇳🇬", abbr: "HA" },
];

const STORAGE_KEY = "pu-applied-lang";

/** Returns the currently applied language code (from localStorage) */
export function getAppliedLangCode(): string {
  return localStorage.getItem(STORAGE_KEY) ?? "hr";
}

/** Returns the full LanguageOption for the currently applied language */
export function getCurrentLanguageOption(): LanguageOption {
  const code = getAppliedLangCode();
  return LANGUAGE_OPTIONS.find((l) => l.code === code) ?? LANGUAGE_OPTIONS[0];
}

// ── Widget state ────────────────────────────────────────────────────────────

let _widgetReady = false;
let _pendingLangCode: string | null = null;

/** Called once polling confirms the widget is available */
export function onGoogleTranslateReady(): void {
  _widgetReady = true;
  if (_pendingLangCode !== null) {
    _applyViaWidget(_pendingLangCode);
    _pendingLangCode = null;
  }
}

// ── Translation strategies ───────────────────────────────────────────────────

/**
 * Strategy 1: manipulate the hidden .goog-te-combo select element.
 * This is the most reliable in-page approach when the widget has initialised.
 */
function _applyViaWidget(code: string): boolean {
  const combo = document.querySelector(".goog-te-combo") as HTMLSelectElement | null;
  if (combo) {
    combo.value = code;
    combo.dispatchEvent(new Event("change"));
    return true;
  }

  const fn = (window as any).doGTranslate;
  if (typeof fn === "function") {
    fn(`hr|${code}`);
    return true;
  }

  return false;
}

/**
 * Strategy 2: open the current page through Google Translate's web proxy.
 * Works everywhere — sandboxed iframes, deployed apps, any browser.
 * Opens in a new tab so the user keeps their current session.
 */
function _applyViaProxy(code: string): void {
  const url = window.location.href;
  window.open(
    `https://translate.google.com/translate?sl=hr&tl=${code}&u=${encodeURIComponent(url)}`,
    "_blank",
    "noopener"
  );
}

// ── Public API ───────────────────────────────────────────────────────────────

/**
 * Apply translation for the given language code.
 * Tries the Google Translate widget first; falls back to proxy if widget is
 * unavailable (e.g. sandboxed iframe preview, CSP restrictions).
 */
export function applyByLangCode(code: string): void {
  localStorage.setItem(STORAGE_KEY, code);

  if (code === "hr") {
    // Reset: if widget is available, switch back. Otherwise nothing to undo.
    if (_widgetReady) _applyViaWidget("hr");
    return;
  }

  if (_widgetReady) {
    const ok = _applyViaWidget(code);
    if (!ok) {
      // Widget said it's ready but select not found — fallback to proxy
      _applyViaProxy(code);
    }
    return;
  }

  // Widget not ready yet — try immediately
  const ok = _applyViaWidget(code);
  if (ok) {
    _widgetReady = true;
    return;
  }

  // Widget truly not available (sandboxed iframe etc.) — use proxy
  _applyViaProxy(code);
}

/** Reset to Croatian without opening a new tab */
export function resetToDefaultLanguage(): void {
  localStorage.setItem(STORAGE_KEY, "hr");
  _pendingLangCode = null;
  if (_widgetReady) _applyViaWidget("hr");
}
