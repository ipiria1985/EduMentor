import { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, Loader2 } from "lucide-react";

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

function pickVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === "hr-HR") ??
    voices.find((v) => v.lang.startsWith("hr")) ??
    voices.find((v) => v.lang.startsWith("bs") || v.lang.startsWith("sr")) ??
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
      if (utterRef.current) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    const onEnd = () => {
      setState("idle");
      utterRef.current = null;
    };
    window.speechSynthesis.addEventListener("end" as never, onEnd);
    return () => window.speechSynthesis.removeEventListener("end" as never, onEnd);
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

    const clean = stripMarkdown(text);
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = "hr-HR";
    utter.rate = 0.95;
    utter.pitch = 1;

    const start = () => {
      const voice = pickVoice();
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
