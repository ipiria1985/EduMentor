import { useState, useEffect, useCallback } from "react";
import { GraduationCap, X, ChevronLeft, ChevronRight, LayoutDashboard, MessageCircle, BrainCircuit, TrendingUp, Trophy, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "pu-tutorial-seen-v1";

interface Step {
  id: number;
  icon: React.ReactNode;
  title: string;
  text: string;
  mood: "happy" | "excited" | "thinking" | "proud";
  color: string;
}

const STEPS: Step[] = [
  {
    id: 0,
    icon: <Sparkles size={28} />,
    title: "Zdravo, ja sam EduMentor! 👋",
    text: "Tvoj osobni AI učitelj. Provest ću te kroz sve što ova aplikacija može za tebe — od pomoći s domaćom zadaćom do praćenja napretka!",
    mood: "happy",
    color: "from-violet-500 to-purple-600",
  },
  {
    id: 1,
    icon: <LayoutDashboard size={28} />,
    title: "Nadzorna ploča",
    text: "Svaki dan počni ovdje! Vidiš dnevni izazov, svoju seriju učenja, ukupne XP bodove i sažetak nedavnih aktivnosti — sve na jednom mjestu.",
    mood: "excited",
    color: "from-blue-500 to-indigo-600",
  },
  {
    id: 2,
    icon: <MessageCircle size={28} />,
    title: "Razgovor s AI učiteljem",
    text: "Pitaj me bilo što! Matematika, povijest, kemija, programiranje — mogu i sliku zadatka pogledati i odmah objasniti rješenje korak po korak.",
    mood: "thinking",
    color: "from-emerald-500 to-teal-600",
  },
  {
    id: 3,
    icon: <BrainCircuit size={28} />,
    title: "Interaktivni kvizovi",
    text: "Testiraj znanje kvizovima prilagođenim tvojem razredu i predmetu. Svaki kviz donosi XP bodove i pomaže ti uočiti što još treba ponoviti.",
    mood: "excited",
    color: "from-orange-500 to-amber-600",
  },
  {
    id: 4,
    icon: <TrendingUp size={28} />,
    title: "Praćenje napretka",
    text: "Vizualni grafikoni pokazuju koliko si naučio/la ovaj tjedan, koji su tvoji najjači predmeti i gdje imaš prostora za rast. Motivirajuće, zar ne?",
    mood: "proud",
    color: "from-pink-500 to-rose-600",
  },
  {
    id: 5,
    icon: <Trophy size={28} />,
    title: "Postignuća i bedževi",
    text: "Zarađuj posebne bedževe: 'Prva lekcija', 'Tjedan zaredom', 'Kviz majstor'... Kolekcionarstvo znanja nikad nije bilo ovako zabavno!",
    mood: "proud",
    color: "from-yellow-500 to-orange-500",
  },
  {
    id: 6,
    icon: <GraduationCap size={28} />,
    title: "Spreman/a za učenje! 🚀",
    text: "To je to! Počni s Nadzornom pločom ili me odmah pitaj nešto u chatu. Uvijek sam tu — samo klikni na gumb u kutu da me zoveš!",
    mood: "happy",
    color: "from-violet-500 to-purple-600",
  },
];

function UcoAvatar({ mood }: { mood: Step["mood"] }) {
  return (
    <div className="ucho-avatar relative w-24 h-24 select-none">
      <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        {/* Glow */}
        <ellipse cx="60" cy="110" rx="28" ry="6" fill="rgba(139,92,246,0.25)" />

        {/* Body */}
        <rect x="38" y="78" width="44" height="28" rx="12" fill="url(#bodyGrad)" />
        {/* Bowtie */}
        <polygon points="54,90 60,95 54,100" fill="#c4b5fd" opacity="0.9" />
        <polygon points="66,90 60,95 66,100" fill="#c4b5fd" opacity="0.9" />
        <circle cx="60" cy="95" r="2.5" fill="#7c3aed" />

        {/* Head */}
        <circle cx="60" cy="58" r="34" fill="url(#headGrad)" />
        {/* Head shine */}
        <ellipse cx="47" cy="42" rx="10" ry="6" fill="white" opacity="0.18" transform="rotate(-20 47 42)" />

        {/* Ears */}
        <rect x="22" y="50" width="8" height="14" rx="4" fill="url(#headGrad)" />
        <rect x="90" y="50" width="8" height="14" rx="4" fill="url(#headGrad)" />
        <rect x="24" y="52" width="4" height="8" rx="2" fill="#ddd6fe" opacity="0.5" />
        <rect x="92" y="52" width="4" height="8" rx="2" fill="#ddd6fe" opacity="0.5" />

        {/* Graduation cap */}
        <rect x="30" y="28" width="60" height="8" rx="3" fill="#1e1b4b" />
        <rect x="54" y="20" width="12" height="10" rx="2" fill="#1e1b4b" />
        {/* Tassel */}
        <circle cx="82" cy="30" r="3" fill="#fbbf24" />
        <line x1="82" y1="33" x2="82" y2="42" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
        <line x1="78" y1="42" x2="86" y2="42" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />

        {/* Eyes */}
        {/* Glasses frames */}
        <rect x="34" y="52" width="20" height="16" rx="8" fill="white" opacity="0.15" stroke="#ddd6fe" strokeWidth="1.5" />
        <rect x="66" y="52" width="20" height="16" rx="8" fill="white" opacity="0.15" stroke="#ddd6fe" strokeWidth="1.5" />
        <line x1="54" y1="60" x2="66" y2="60" stroke="#ddd6fe" strokeWidth="1.5" />

        {/* Pupils */}
        <circle cx="44" cy="60" r="5" fill="white" />
        <circle cx="76" cy="60" r="5" fill="white" />
        <circle
          cx={mood === "thinking" ? "45" : "44"}
          cy={mood === "thinking" ? "59" : "60"}
          r="3"
          fill="#1e1b4b"
          className="ucho-pupil"
        />
        <circle
          cx={mood === "thinking" ? "77" : "76"}
          cy={mood === "thinking" ? "59" : "60"}
          r="3"
          fill="#1e1b4b"
          className="ucho-pupil"
        />
        {/* Eye shine */}
        <circle cx="46" cy="58" r="1.2" fill="white" />
        <circle cx="78" cy="58" r="1.2" fill="white" />

        {/* Eyebrows based on mood */}
        {mood === "excited" && (
          <>
            <path d="M36 49 Q44 45 52 49" stroke="#ddd6fe" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M68 49 Q76 45 84 49" stroke="#ddd6fe" strokeWidth="2" strokeLinecap="round" fill="none" />
          </>
        )}
        {mood === "thinking" && (
          <>
            <path d="M36 50 Q44 47 52 50" stroke="#ddd6fe" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M68 48 Q76 50 84 49" stroke="#ddd6fe" strokeWidth="2" strokeLinecap="round" fill="none" />
          </>
        )}
        {(mood === "happy" || mood === "proud") && (
          <>
            <path d="M36 50 Q44 47 52 50" stroke="#ddd6fe" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M68 50 Q76 47 84 50" stroke="#ddd6fe" strokeWidth="2" strokeLinecap="round" fill="none" />
          </>
        )}

        {/* Mouth based on mood */}
        {(mood === "happy" || mood === "excited") && (
          <path d="M50 74 Q60 82 70 74" stroke="#ddd6fe" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        )}
        {mood === "thinking" && (
          <path d="M52 76 Q60 75 68 76" stroke="#ddd6fe" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        )}
        {mood === "proud" && (
          <>
            <path d="M50 74 Q60 81 70 74" stroke="#ddd6fe" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M55 78 Q60 81 65 78" fill="#ddd6fe" opacity="0.4" />
          </>
        )}

        {/* Antenna */}
        <line x1="60" y1="24" x2="60" y2="16" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="60" cy="13" r="4" fill="#a78bfa" className="ucho-antenna" />

        <defs>
          <linearGradient id="headGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#4f46e5" />
          </linearGradient>
          <linearGradient id="bodyGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6d28d9" />
            <stop offset="100%" stopColor="#3730a3" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export function TutorialAvatar() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [animDir, setAnimDir] = useState<"in" | "out">("in");
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const seen = localStorage.getItem(STORAGE_KEY);
    if (!seen) {
      const t = setTimeout(() => setOpen(true), 1400);
      return () => clearTimeout(t);
    }
    return undefined;
  }, []);

  const current = STEPS[step];

  const goTo = useCallback((next: number) => {
    setAnimDir("out");
    setVisible(false);
    setTimeout(() => {
      setStep(next);
      setAnimDir("in");
      setVisible(true);
    }, 200);
  }, []);

  const close = useCallback(() => {
    localStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
    setStep(0);
  }, []);

  const handleNext = useCallback(() => {
    if (step < STEPS.length - 1) {
      goTo(step + 1);
    } else {
      close();
    }
  }, [step, goTo, close]);

  const handlePrev = useCallback(() => {
    if (step > 0) goTo(step - 1);
  }, [step, goTo]);

  return (
    <>
      {/* Floating trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full shadow-2xl shadow-violet-500/40 bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-200 ring-4 ring-white/20"
        aria-label="Otvori tutorial"
      >
        <span className="text-2xl">🎓</span>
      </button>

      {/* Tutorial panel */}
      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-end p-4 md:items-end md:justify-end pointer-events-none"
          style={{ paddingBottom: "84px", paddingRight: "20px" }}
        >
          {/* Backdrop (subtle) */}
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-[2px] pointer-events-auto"
            onClick={close}
          />

          {/* Panel */}
          <div
            className="relative pointer-events-auto w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl shadow-black/30"
            style={{
              animation: "slideUpIn 0.35s cubic-bezier(0.34,1.56,0.64,1) both",
            }}
          >
            {/* Top gradient header */}
            <div className={`bg-gradient-to-br ${current.color} p-5 pb-6 flex flex-col items-center gap-2 relative`}>
              {/* Close button */}
              <button
                onClick={close}
                className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <X size={14} className="text-white" />
              </button>

              {/* Step indicator pills */}
              <div className="flex gap-1.5 mb-1">
                {STEPS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goTo(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === step ? "w-6 bg-white" : "w-1.5 bg-white/40 hover:bg-white/60"
                    }`}
                  />
                ))}
              </div>

              {/* Avatar */}
              <div className="ucho-float mt-1">
                <UcoAvatar mood={current.mood} />
              </div>

              {/* Avatar name badge */}
              <div className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                <span className="text-white text-xs font-semibold tracking-wide">EduMentor • AI Asistent</span>
              </div>
            </div>

            {/* Content area */}
            <div className="bg-card p-5">
              {/* Step content */}
              <div
                style={{
                  opacity: visible ? 1 : 0,
                  transform: visible
                    ? "translateX(0)"
                    : animDir === "out"
                    ? "translateX(-12px)"
                    : "translateX(12px)",
                  transition: "opacity 0.18s ease, transform 0.18s ease",
                }}
              >
                {/* Feature icon + title */}
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${current.color} flex items-center justify-center text-white shadow-lg flex-shrink-0`}>
                    {current.icon}
                  </div>
                  <h3 className="font-bold text-base text-foreground leading-tight">{current.title}</h3>
                </div>

                {/* Speech bubble text */}
                <div className="relative bg-secondary/60 rounded-2xl rounded-tl-sm p-4 mb-4">
                  <p className="text-sm text-foreground/90 leading-relaxed">{current.text}</p>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrev}
                  disabled={step === 0}
                  className="flex-1 gap-1 rounded-xl"
                >
                  <ChevronLeft size={15} /> Natrag
                </Button>
                <Button
                  size="sm"
                  onClick={handleNext}
                  className={`flex-[2] gap-1 rounded-xl font-semibold bg-gradient-to-r ${current.color} border-0 text-white hover:opacity-90 shadow-lg`}
                >
                  {step === STEPS.length - 1 ? (
                    "Počni učiti! 🚀"
                  ) : (
                    <>Dalje <ChevronRight size={15} /></>
                  )}
                </Button>
              </div>

              {/* Skip link */}
              {step < STEPS.length - 1 && (
                <button
                  onClick={close}
                  className="w-full text-center text-xs text-muted-foreground hover:text-foreground mt-2.5 transition-colors"
                >
                  Preskoči tutorial
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
