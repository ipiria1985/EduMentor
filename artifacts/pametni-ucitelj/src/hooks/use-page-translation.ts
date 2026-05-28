import { useEffect, useRef } from "react";
import {
  onGoogleTranslateReady,
  getAppliedLangCode,
} from "@/lib/language-codes";

/**
 * Initializes the Google Translate widget and re-applies the stored language
 * on every page load. Language changes are driven by the LanguageSwitcher
 * dropdown — no longer linked to the user profile.
 */
export function usePageTranslation() {
  const widgetInitializedRef = useRef(false);

  useEffect(() => {
    if (widgetInitializedRef.current) return;

    const MAX_WAIT = 15000;
    const INTERVAL = 300;
    const start = Date.now();

    const timer = setInterval(() => {
      // Check for the actual select combo element (more reliable than doGTranslate)
      const combo = document.querySelector(".goog-te-combo") as HTMLSelectElement | null;
      const hasWidget = combo !== null || typeof (window as any).doGTranslate === "function";

      if (hasWidget) {
        clearInterval(timer);
        if (!widgetInitializedRef.current) {
          widgetInitializedRef.current = true;
          onGoogleTranslateReady();

          // Re-apply stored language (since no cookie is used)
          const stored = getAppliedLangCode();
          if (stored && stored !== "hr" && combo) {
            combo.value = stored;
            combo.dispatchEvent(new Event("change"));
          }
        }
      } else if (Date.now() - start > MAX_WAIT) {
        clearInterval(timer);
      }
    }, INTERVAL);

    return () => clearInterval(timer);
  }, []);
}
