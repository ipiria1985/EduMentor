import { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, Loader2 } from "lucide-react";
import { getAppliedLangCode } from "@/lib/language-codes";

function stripMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/#{1,6}\s+/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^>\s+/gm, "")
    .replace(/^[-*+]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/\n{2,}/g, ". ")
    .replace(/\n/g, " ")
    .trim();
}

/**
 * Maps Google Translate 2-letter codes → BCP-47 language tags
 * used by the Web Speech API.
 */
const LANG_MAP: Record<string, string> = {
  hr: "hr-HR",
  en: "en-US",
  de: "de-DE",
  fr: "fr-FR",
  es: "es-ES",
  it: "it-IT",
  pt: "pt-PT",
  nl: "nl-NL",
  pl: "pl-PL",
  cs: "cs-CZ",
  sk: "sk-SK",
  hu: "hu-HU",
  ro: "ro-RO",
  bg: "bg-BG",
  el: "el-GR",
  sv: "sv-SE",
  no: "nb-NO",
  da: "da-DK",
  fi: "fi-FI",
  is: "is-IS",
  lt: "lt-LT",
  lv: "lv-LV",
  et: "et-EE",
  sr: "sr-RS",
  bs: "bs-BA",
  sl: "sl-SI",
  mk: "mk-MK",
  sq: "sq-AL",
  tr: "tr-TR",
  az: "az-AZ",
  uz: "uz-UZ",
  kk: "kk-KZ",
  ka: "ka-GE",
  hy: "hy-AM",
  ru: "ru-RU",
  uk: "uk-UA",
  be: "be-BY",
  ar: "ar-SA",
  iw: "he-IL", // Google uses "iw" for Hebrew
  fa: "fa-IR",
  ur: "ur-PK",
  hi: "hi-IN",
  bn: "bn-BD",
  id: "id-ID",
  ms: "ms-MY",
  vi: "vi-VN",
  th: "th-TH",
  "zh-CN": "zh-CN",
  ja: "ja-JP",
  ko: "ko-KR",
  ca: "ca-ES",
  gl: "gl-ES",
  eu: "eu-ES",
  sw: "sw-KE",
  am: "am-ET",
  yo: "yo-NG",
  ha: "ha-NG",
};

function getLangTag(): string {
  const code = getAppliedLangCode();
  return LANG_MAP[code] ?? code;
}

function pickVoice(langTag: string): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  const base = langTag.split("-")[0].toLowerCase();

  return (
    // Exact match first
    voices.find((v) => v.lang.toLowerCase() === langTag.toLowerCase()) ??
    // Prefix match (e.g. "en" matches "en-GB")
    voices.find((v) => v.lang.toLowerCase().startsWith(base + "-")) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(base)) ??
    null
  );
}

interface SpeakButtonProps {
  text: string;
}

export function SpeakButton({ text }: SpeakButtonProps) {
  const [state, setState] = useState<"idle" | "loading" | "speaking">("idle");
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    return () => {
      if (utterRef.current) window.speechSynthesis.cancel();
    };
  }, []);

  const handleToggle = () => {
    if (state === "speaking") {
      window.speechSynthesis.cancel();
      setState("idle");
      utterRef.current = null;
      return;
    }

    setState("loading");
    window.speechSynthesis.cancel();

    const langTag = getLangTag();
    const clean = stripMarkdown(text);
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = langTag;
    utter.rate = 0.95;
    utter.pitch = 1;

    const start = () => {
      const voice = pickVoice(langTag);
      if (voice) utter.voice = voice;
      utter.onstart = () => setState("speaking");
      utter.onend = () => { setState("idle"); utterRef.current = null; };
      utter.onerror = () => { setState("idle"); utterRef.current = null; };
      utterRef.current = utter;
      window.speechSynthesis.speak(utter);
    };

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      start();
    } else {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.onvoiceschanged = null;
        start();
      };
      setTimeout(start, 500);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={state === "speaking" ? "Zaustavi čitanje" : "Čitaj naglas"}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all duration-150 ${
        state === "speaking"
          ? "bg-primary/10 border-primary/30 text-primary animate-pulse"
          : "text-muted-foreground hover:text-foreground hover:bg-secondary border-transparent hover:border-border/50"
      }`}
    >
      {state === "loading" ? (
        <Loader2 size={12} className="animate-spin" />
      ) : state === "speaking" ? (
        <VolumeX size={12} />
      ) : (
        <Volume2 size={12} />
      )}
      {state === "speaking" ? "Zaustavi" : "Čitaj"}
    </button>
  );
}
