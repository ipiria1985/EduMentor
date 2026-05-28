import { useEffect, useRef } from "react";
import { useGetMyProfile } from "@workspace/api-client-react";
import {
  applyPageLanguage,
  onGoogleTranslateReady,
  getAppliedLangCode,
} from "@/lib/language-codes";

/**
 * Watches the logged-in user's language preference and applies Google Translate.
 * No cookies, no page reload — uses doGTranslate() directly.
 */
export function usePageTranslation() {
  const { data: profile } = useGetMyProfile();
  const widgetInitializedRef = useRef(false);

  // One-time setup: wait for Google Translate widget to initialize,
  // then apply whatever language is stored in localStorage.
  useEffect(() => {
    if (widgetInitializedRef.current) return;

    const MAX_WAIT = 12000;
    const INTERVAL = 300;
    const start = Date.now();

    const timer = setInterval(() => {
      if (typeof (window as any).doGTranslate === "function") {
        clearInterval(timer);
        if (!widgetInitializedRef.current) {
          widgetInitializedRef.current = true;
          onGoogleTranslateReady();

          // Re-apply stored language on page load (since no cookie)
          const stored = getAppliedLangCode();
          if (stored && stored !== "hr") {
            (window as any).doGTranslate(`hr|${stored}`);
          }
        }
      } else if (Date.now() - start > MAX_WAIT) {
        clearInterval(timer);
      }
    }, INTERVAL);

    return () => clearInterval(timer);
  }, []);

  // React to profile language changes
  useEffect(() => {
    if (profile === undefined) return;
    applyPageLanguage(profile?.language ?? null);
  }, [profile?.language]);
}
