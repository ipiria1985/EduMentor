import { useState } from "react";
import { useA11y } from "@/lib/accessibility-context";
import type { FontSize } from "@/lib/accessibility-context";
import {
  Accessibility,
  AArrowUp,
  AArrowDown,
  ALargeSmall,
  Contrast,
  FlipHorizontal2,
  BookMarked,
  Space,
  Zap,
  Link2,
  RotateCcw,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const FONT_OPTIONS: { label: string; value: FontSize; symbol: string }[] = [
  { label: "Malo", value: "small", symbol: "A−" },
  { label: "Normalno", value: "normal", symbol: "A" },
  { label: "Veliko", value: "large", symbol: "A+" },
  { label: "Najveće", value: "larger", symbol: "A++" },
];

interface ToggleRowProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  active: boolean;
  onToggle: () => void;
}

function ToggleRow({ icon, label, description, active, onToggle }: ToggleRowProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all duration-150 text-left group ${
        active
          ? "bg-primary/10 border-primary/40 text-primary"
          : "bg-transparent border-border/50 text-foreground hover:bg-secondary"
      }`}
      aria-pressed={active}
    >
      <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
        active ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground group-hover:text-foreground"
      }`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium leading-none mb-0.5">{label}</p>
        <p className="text-xs text-muted-foreground leading-tight">{description}</p>
      </div>
      <div className={`flex-shrink-0 w-9 h-5 rounded-full transition-colors relative ${
        active ? "bg-primary" : "bg-muted"
      }`}>
        <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
          active ? "translate-x-4" : "translate-x-0.5"
        }`} />
      </div>
    </button>
  );
}

export function AccessibilityPanel() {
  const [open, setOpen] = useState(false);
  const { settings, set, reset, anyActive } = useA11y();

  return (
    <>
      {/* Trigger button */}
      <div className="relative">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setOpen((v) => !v)}
          title="Alati za dostupnost"
          className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground relative"
          aria-label="Otvori alate za dostupnost"
        >
          <Accessibility size={16} />
          {anyActive && (
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-primary rounded-full border-2 border-background" />
          )}
        </Button>
      </div>

      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Panel */}
      {open && (
        <div
          className="absolute top-12 right-4 z-50 w-80 bg-card border border-border rounded-2xl shadow-2xl shadow-black/10 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200"
          role="dialog"
          aria-label="Alati za dostupnost"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b bg-secondary/30">
            <div className="flex items-center gap-2">
              <Accessibility size={18} className="text-primary" />
              <span className="font-semibold text-sm">Alati za dostupnost</span>
            </div>
            <div className="flex items-center gap-1">
              {anyActive && (
                <button
                  type="button"
                  onClick={reset}
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 px-2 py-1 rounded-md hover:bg-secondary transition-colors"
                  title="Resetiraj sve postavke"
                >
                  <RotateCcw size={11} />
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                aria-label="Zatvori"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          <div className="p-3 space-y-3 max-h-[70vh] overflow-y-auto">
            {/* Font size */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 px-1 flex items-center gap-1.5">
                <ALargeSmall size={12} />
                Veličina teksta
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {FONT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => set("fontSize", opt.value)}
                    className={`flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl border text-center transition-all ${
                      settings.fontSize === opt.value
                        ? "bg-primary/10 border-primary/50 text-primary"
                        : "border-border/50 hover:bg-secondary text-foreground"
                    }`}
                    aria-pressed={settings.fontSize === opt.value}
                    title={opt.label}
                  >
                    <span className={`font-bold leading-none ${
                      opt.value === "small" ? "text-xs" :
                      opt.value === "normal" ? "text-sm" :
                      opt.value === "large" ? "text-base" : "text-lg"
                    }`}>
                      {opt.symbol}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{opt.label}</span>
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-center gap-2 mt-2">
                <button
                  type="button"
                  disabled={settings.fontSize === "small"}
                  onClick={() => {
                    const order: FontSize[] = ["small", "normal", "large", "larger"];
                    const idx = order.indexOf(settings.fontSize);
                    if (idx > 0) set("fontSize", order[idx - 1]);
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border/60 text-xs font-medium hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <AArrowDown size={13} /> Smanji
                </button>
                <button
                  type="button"
                  disabled={settings.fontSize === "larger"}
                  onClick={() => {
                    const order: FontSize[] = ["small", "normal", "large", "larger"];
                    const idx = order.indexOf(settings.fontSize);
                    if (idx < order.length - 1) set("fontSize", order[idx + 1]);
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border/60 text-xs font-medium hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <AArrowUp size={13} /> Povećaj
                </button>
              </div>
            </div>

            <div className="border-t border-border/40" />

            {/* Toggles */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 px-1 flex items-center gap-1.5">
                <Contrast size={12} />
                Kontrast i boje
              </p>

              <ToggleRow
                icon={<Contrast size={15} />}
                label="Visoki kontrast"
                description="Pojačava kontrast boja za bolju čitljivost"
                active={settings.highContrast}
                onToggle={() => set("highContrast", !settings.highContrast)}
              />

              <ToggleRow
                icon={<FlipHorizontal2 size={15} />}
                label="Negativni kontrast"
                description="Invertira boje ekrana"
                active={settings.negativeContrast}
                onToggle={() => set("negativeContrast", !settings.negativeContrast)}
              />
            </div>

            <div className="border-t border-border/40" />

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 px-1 flex items-center gap-1.5">
                <BookMarked size={12} />
                Čitanje
              </p>

              <ToggleRow
                icon={<BookMarked size={15} />}
                label="Font za disleksiju"
                description="Prelazi na čitljiviji font"
                active={settings.dyslexiaFont}
                onToggle={() => set("dyslexiaFont", !settings.dyslexiaFont)}
              />

              <ToggleRow
                icon={<Space size={15} />}
                label="Povećan razmak"
                description="Veći razmak između slova i redova"
                active={settings.textSpacing}
                onToggle={() => set("textSpacing", !settings.textSpacing)}
              />

              <ToggleRow
                icon={<Link2 size={15} />}
                label="Naglasi poveznice"
                description="Sve poveznice su podcrtane i istaknute"
                active={settings.highlightLinks}
                onToggle={() => set("highlightLinks", !settings.highlightLinks)}
              />
            </div>

            <div className="border-t border-border/40" />

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 px-1 flex items-center gap-1.5">
                <Zap size={12} />
                Animacije
              </p>

              <ToggleRow
                icon={<Zap size={15} />}
                label="Smanji animacije"
                description="Isključuje prijelaze i efekte kretanja"
                active={settings.reduceMotion}
                onToggle={() => set("reduceMotion", !settings.reduceMotion)}
              />
            </div>
          </div>

          <div className="px-4 py-2.5 border-t bg-secondary/20 text-center">
            <p className="text-[10px] text-muted-foreground">
              Postavke se automatski čuvaju
            </p>
          </div>
        </div>
      )}
    </>
  );
}
