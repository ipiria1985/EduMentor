import { useEffect } from "react";
import { useGetMyProfile } from "@workspace/api-client-react";
import { applyPageLanguage } from "@/lib/language-codes";

/**
 * Watches the logged-in user's language preference and triggers
 * Google Translate to translate the page when it changes.
 * Uses localStorage to avoid reload loops.
 */
export function usePageTranslation() {
  const { data: profile } = useGetMyProfile();

  useEffect(() => {
    if (profile === undefined) return; // still loading
    applyPageLanguage(profile?.language ?? null);
  }, [profile?.language]);
}
