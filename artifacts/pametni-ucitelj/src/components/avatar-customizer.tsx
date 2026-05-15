import { useState, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Shuffle, Check } from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────

export interface AvatarConfig {
  style: "adventurer" | "micah" | "bottts" | "fun-emoji" | "lorelei";
  seed: string;
  backgroundColor: string;
  // adventurer / micah
  skinColor?: string;
  hairStyle?: string;
  hairColor?: string;
  eyes?: string;
  eyebrows?: string;
  mouth?: string;
  accessories?: string;
  accessoriesColor?: string;
  clothingColor?: string;
  features?: string;
}

// ─── Data ──────────────────────────────────────────────────────────────────

const SKIN_COLORS = [
  { label: "Svijetla",  hex: "f2d3b1" },
  { label: "Breskva",   hex: "fdbcb4" },
  { label: "Prirodna",  hex: "ecad80" },
  { label: "Smeđa",     hex: "d08b5b" },
  { label: "Tamna",     hex: "ae5d29" },
  { label: "Tamnosmeđa",hex: "694d3d" },
  { label: "Ebonova",   hex: "77311d" },
  { label: "Zlatna",    hex: "fd9841" },
];

const HAIR_STYLES = [
  { id: "short01", label: "Kratka 1" }, { id: "short02", label: "Kratka 2" },
  { id: "short03", label: "Kratka 3" }, { id: "short04", label: "Kratka 4" },
  { id: "short05", label: "Kratka 5" }, { id: "short06", label: "Kratka 6" },
  { id: "short07", label: "Kratka 7" }, { id: "short08", label: "Kratka 8" },
  { id: "short09", label: "Kratka 9" }, { id: "short10", label: "Kratka 10" },
  { id: "short11", label: "Kratka 11" }, { id: "short12", label: "Kratka 12" },
  { id: "long01",  label: "Duga 1"   }, { id: "long02",  label: "Duga 2"   },
  { id: "long03",  label: "Duga 3"   }, { id: "long04",  label: "Duga 4"   },
  { id: "long05",  label: "Duga 5"   }, { id: "long06",  label: "Duga 6"   },
  { id: "long07",  label: "Duga 7"   }, { id: "long08",  label: "Duga 8"   },
  { id: "long09",  label: "Duga 9"   }, { id: "long10",  label: "Duga 10"  },
  { id: "long11",  label: "Duga 11"  }, { id: "long12",  label: "Duga 12"  },
  { id: "pixie",   label: "Pixie"    },
];

const HAIR_COLORS = [
  { label: "Crna",       hex: "0e0e0e" },
  { label: "Tamnosmeđa", hex: "562306" },
  { label: "Smeđa",      hex: "6a4e35" },
  { label: "Karamel",    hex: "a55728" },
  { label: "Zlatna",     hex: "d6b370" },
  { label: "Plavuša",    hex: "e8d5a3" },
  { label: "Crvena",     hex: "c93305" },
  { label: "Auburn",     hex: "ab2a18" },
  { label: "Ružičasta",  hex: "f4c4d0" },
  { label: "Plava",      hex: "4a90d9" },
  { label: "Ljubičasta", hex: "592454" },
  { label: "Zelena",     hex: "3eac2c" },
  { label: "Bijela",     hex: "ecdcbf" },
  { label: "Sijeđa",     hex: "b9a05f" },
];

const EYE_STYLES = Array.from({ length: 26 }, (_, i) => ({
  id: `variant${String(i + 1).padStart(2, "0")}`,
  label: `Oči ${i + 1}`,
}));

const EYEBROW_STYLES = Array.from({ length: 15 }, (_, i) => ({
  id: `variant${String(i + 1).padStart(2, "0")}`,
  label: `Obrve ${i + 1}`,
}));

const MOUTH_STYLES = Array.from({ length: 30 }, (_, i) => ({
  id: `variant${String(i + 1).padStart(2, "0")}`,
  label: `Usta ${i + 1}`,
}));

const ACCESSORIES = [
  { id: "",           label: "Bez" },
  { id: "glasses",    label: "Naočale 1" },
  { id: "glasses2",   label: "Naočale 2" },
  { id: "glasses3",   label: "Naočale 3" },
  { id: "glasses4",   label: "Naočale 4" },
  { id: "glasses5",   label: "Naočale 5" },
  { id: "earrings",   label: "Naušnice 1" },
  { id: "earrings2",  label: "Naušnice 2" },
  { id: "earrings3",  label: "Naušnice 3" },
];

const ACCESSORY_COLORS = [
  { label: "Zlatna",    hex: "f5d269" },
  { label: "Srebrna",   hex: "c0c0c0" },
  { label: "Crna",      hex: "222222" },
  { label: "Plava",     hex: "4a90d9" },
  { label: "Crvena",    hex: "e74c3c" },
  { label: "Zelena",    hex: "2ecc71" },
  { label: "Ružičasta", hex: "ff69b4" },
  { label: "Narančasta",hex: "e67e22" },
];

const BG_COLORS = [
  { label: "Plava",      hex: "b6e3f4" },
  { label: "Narančasta", hex: "ffdfbf" },
  { label: "Lavanda",    hex: "d1d4f9" },
  { label: "Ljubičasta", hex: "c0aede" },
  { label: "Ružičasta",  hex: "ffd5dc" },
  { label: "Zelena",     hex: "c9e8d1" },
  { label: "Žuta",       hex: "fff3b0" },
  { label: "Tirkizna",   hex: "b2eeeb" },
  { label: "Bijela",     hex: "ffffff" },
  { label: "Siva",       hex: "e8e8e8" },
  { label: "Tamna",      hex: "2d2d2d" },
  { label: "Prozirna",   hex: "transparent" },
];

const CLOTHING_COLORS = [
  { label: "Plava",      hex: "5bc0f8" },
  { label: "Tamno plava",hex: "264f8f" },
  { label: "Crvena",     hex: "e03c31" },
  { label: "Zelena",     hex: "3cb371" },
  { label: "Žuta",       hex: "f5c518" },
  { label: "Ljubičasta", hex: "7c4dff" },
  { label: "Narančasta", hex: "ff7043" },
  { label: "Crna",       hex: "111111" },
  { label: "Bijela",     hex: "f0f0f0" },
  { label: "Smeđa",      hex: "7b4f2e" },
  { label: "Ružičasta",  hex: "f48fb1" },
  { label: "Siva",       hex: "9e9e9e" },
];

const FEATURES = [
  { id: "",            label: "Bez" },
  { id: "birthmark",   label: "Madeža" },
  { id: "blush",       label: "Rumenilo" },
  { id: "freckles",    label: "Pjegice" },
  { id: "mustache",    label: "Brkovi" },
];

// ─── URL builder ───────────────────────────────────────────────────────────

export function buildAvatarUrl(cfg: AvatarConfig): string {
  const base = `https://api.dicebear.com/9.x/${cfg.style}/svg`;
  const p = new URLSearchParams();
  p.set("seed", cfg.seed || "custom");
  if (cfg.backgroundColor && cfg.backgroundColor !== "transparent") {
    p.set("backgroundColor", cfg.backgroundColor);
  }
  if (cfg.style === "adventurer") {
    if (cfg.skinColor)        p.set("skinColor", cfg.skinColor);
    if (cfg.hairStyle)        p.set("hair", cfg.hairStyle);
    if (cfg.hairColor)        p.set("hairColor", cfg.hairColor);
    if (cfg.eyes)             p.set("eyes", cfg.eyes);
    if (cfg.eyebrows)         p.set("eyebrows", cfg.eyebrows);
    if (cfg.mouth)            p.set("mouth", cfg.mouth);
    if (cfg.accessories)      p.set("accessories", cfg.accessories);
    if (cfg.accessoriesColor) p.set("accessoriesColor", cfg.accessoriesColor);
    if (cfg.clothingColor)    p.set("clothingColor", cfg.clothingColor);
    if (cfg.features)         p.set("features", cfg.features);
  }
  return `${base}?${p.toString()}`;
}

// Parse an existing DiceBear URL back into AvatarConfig
export function parseAvatarUrl(url: string | null | undefined): AvatarConfig {
  const defaults: AvatarConfig = {
    style: "adventurer",
    seed: "Mia",
    backgroundColor: "b6e3f4",
    skinColor: "f2d3b1",
    hairStyle: "long01",
    hairColor: "562306",
    eyes: "variant01",
    eyebrows: "variant01",
    mouth: "variant04",
    accessories: "",
    accessoriesColor: "f5d269",
    clothingColor: "5bc0f8",
    features: "",
  };
  if (!url || !url.includes("dicebear")) return defaults;
  try {
    const [base, query] = url.split("?");
    const styleMatch = base.match(/9\.x\/([^/]+)\//);
    const p = new URLSearchParams(query || "");
    return {
      style: (styleMatch?.[1] as AvatarConfig["style"]) || defaults.style,
      seed: p.get("seed") || defaults.seed,
      backgroundColor: p.get("backgroundColor") || defaults.backgroundColor,
      skinColor: p.get("skinColor") || defaults.skinColor,
      hairStyle: p.get("hair") || defaults.hairStyle,
      hairColor: p.get("hairColor") || defaults.hairColor,
      eyes: p.get("eyes") || defaults.eyes,
      eyebrows: p.get("eyebrows") || defaults.eyebrows,
      mouth: p.get("mouth") || defaults.mouth,
      accessories: p.get("accessories") || defaults.accessories,
      accessoriesColor: p.get("accessoriesColor") || defaults.accessoriesColor,
      clothingColor: p.get("clothingColor") || defaults.clothingColor,
      features: p.get("features") || defaults.features,
    };
  } catch {
    return defaults;
  }
}

// ─── Sub-components ────────────────────────────────────────────────────────

function ColorSwatch({
  hex, label, selected, onClick,
}: { hex: string; label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      title={label}
      onClick={onClick}
      className={`w-8 h-8 rounded-lg border-2 transition-all hover:scale-110 ${
        selected ? "border-primary shadow-md shadow-primary/30 scale-110" : "border-transparent hover:border-border"
      }`}
      style={{ backgroundColor: hex === "transparent" ? undefined : `#${hex}`, background: hex === "transparent" ? "conic-gradient(#ccc 90deg, white 90deg 180deg, #ccc 180deg 270deg, white 270deg)" : undefined }}
    >
      {selected && <Check size={12} className="m-auto text-white drop-shadow" strokeWidth={3} />}
    </button>
  );
}

function OptionGrid<T extends { id: string; label: string }>({
  options, value, onChange, columns = 4,
}: { options: T[]; value: string; onChange: (id: string) => void; columns?: number }) {
  return (
    <div className={`grid gap-1.5`} style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-all border truncate ${
            value === o.id
              ? "bg-primary text-primary-foreground border-primary shadow-sm"
              : "bg-secondary/60 border-transparent hover:bg-secondary hover:border-border text-foreground/80"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ─── Main Dialog ───────────────────────────────────────────────────────────

interface Props {
  open: boolean;
  currentUrl?: string | null;
  onSave: (url: string, config: AvatarConfig) => Promise<void>;
  onClose: () => void;
}

export function AvatarCustomizerDialog({ open, currentUrl, onSave, onClose }: Props) {
  const [cfg, setCfg] = useState<AvatarConfig>(() => parseAvatarUrl(currentUrl));
  const [saving, setSaving] = useState(false);

  const set = useCallback(<K extends keyof AvatarConfig>(key: K, val: AvatarConfig[K]) => {
    setCfg((prev) => ({ ...prev, [key]: val }));
  }, []);

  const randomize = () => {
    const rand = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    setCfg({
      style: "adventurer",
      seed: Math.random().toString(36).slice(2, 8),
      backgroundColor: rand(BG_COLORS).hex,
      skinColor:        rand(SKIN_COLORS).hex,
      hairStyle:        rand(HAIR_STYLES).id,
      hairColor:        rand(HAIR_COLORS).hex,
      eyes:             rand(EYE_STYLES).id,
      eyebrows:         rand(EYEBROW_STYLES).id,
      mouth:            rand(MOUTH_STYLES).id,
      accessories:      rand(ACCESSORIES).id,
      accessoriesColor: rand(ACCESSORY_COLORS).hex,
      clothingColor:    rand(CLOTHING_COLORS).hex,
      features:         rand(FEATURES).id,
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(buildAvatarUrl(cfg), cfg);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const previewUrl = buildAvatarUrl(cfg);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-3xl w-full max-h-[90vh] flex flex-col p-0 gap-0">
        <DialogHeader className="px-6 pt-5 pb-4 border-b">
          <DialogTitle className="text-xl">Uredi lik</DialogTitle>
          <DialogDescription>Prilagodi svaki detalj svog avatara. Promjene se vide odmah.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-1 overflow-hidden">
          {/* ── Left: live preview ── */}
          <div className="hidden md:flex flex-col items-center justify-center w-56 border-r bg-secondary/20 px-6 py-8 gap-4 flex-shrink-0">
            <div
              className="w-44 h-44 rounded-3xl shadow-xl overflow-hidden ring-4 ring-primary/20 transition-all duration-300"
              style={{ backgroundColor: cfg.backgroundColor !== "transparent" ? `#${cfg.backgroundColor}` : undefined }}
            >
              <img
                key={previewUrl}
                src={previewUrl}
                alt="Preview"
                className="w-full h-full object-contain"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="gap-2 rounded-full w-full"
              onClick={randomize}
              data-testid="button-randomize-avatar"
            >
              <Shuffle size={14} /> Slučajno
            </Button>
          </div>

          {/* ── Right: controls ── */}
          <div className="flex-1 overflow-y-auto">
            <Tabs defaultValue="lice" className="w-full">
              <TabsList className="w-full rounded-none border-b bg-transparent h-auto p-0 justify-start overflow-x-auto flex-nowrap">
                {[
                  { value: "lice",     label: "Lice" },
                  { value: "kosa",     label: "Kosa" },
                  { value: "dodaci",   label: "Dodaci" },
                  { value: "boje",     label: "Boje" },
                ].map((t) => (
                  <TabsTrigger
                    key={t.value}
                    value={t.value}
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-5 py-3 text-sm font-medium whitespace-nowrap"
                  >
                    {t.label}
                  </TabsTrigger>
                ))}
              </TabsList>

              {/* ── Tab: Lice ── */}
              <TabsContent value="lice" className="p-5 space-y-5 mt-0">
                {/* Mobile preview */}
                <div className="md:hidden flex items-center gap-4 p-3 bg-secondary/30 rounded-xl">
                  <img src={previewUrl} alt="preview" className="w-16 h-16 rounded-xl" />
                  <Button variant="outline" size="sm" className="gap-1.5 rounded-full" onClick={randomize}>
                    <Shuffle size={13} /> Slučajno
                  </Button>
                </div>

                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Ton kože</p>
                  <div className="flex flex-wrap gap-2">
                    {SKIN_COLORS.map((c) => (
                      <ColorSwatch key={c.hex} {...c} selected={cfg.skinColor === c.hex} onClick={() => set("skinColor", c.hex)} />
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Oči ({EYE_STYLES.findIndex(e => e.id === cfg.eyes) + 1}/{EYE_STYLES.length})</p>
                  <OptionGrid options={EYE_STYLES} value={cfg.eyes || ""} onChange={(v) => set("eyes", v)} columns={5} />
                </div>

                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Obrve ({EYEBROW_STYLES.findIndex(e => e.id === cfg.eyebrows) + 1}/{EYEBROW_STYLES.length})</p>
                  <OptionGrid options={EYEBROW_STYLES} value={cfg.eyebrows || ""} onChange={(v) => set("eyebrows", v)} columns={5} />
                </div>

                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Usta ({MOUTH_STYLES.findIndex(m => m.id === cfg.mouth) + 1}/{MOUTH_STYLES.length})</p>
                  <OptionGrid options={MOUTH_STYLES} value={cfg.mouth || ""} onChange={(v) => set("mouth", v)} columns={5} />
                </div>

                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Posebnost lica</p>
                  <OptionGrid options={FEATURES} value={cfg.features || ""} onChange={(v) => set("features", v)} columns={3} />
                </div>
              </TabsContent>

              {/* ── Tab: Kosa ── */}
              <TabsContent value="kosa" className="p-5 space-y-5 mt-0">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Stil frizure</p>
                  <OptionGrid options={HAIR_STYLES} value={cfg.hairStyle || ""} onChange={(v) => set("hairStyle", v)} columns={4} />
                </div>

                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Boja kose</p>
                  <div className="flex flex-wrap gap-2">
                    {HAIR_COLORS.map((c) => (
                      <ColorSwatch key={c.hex} {...c} selected={cfg.hairColor === c.hex} onClick={() => set("hairColor", c.hex)} />
                    ))}
                  </div>
                </div>
              </TabsContent>

              {/* ── Tab: Dodaci ── */}
              <TabsContent value="dodaci" className="p-5 space-y-5 mt-0">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Naočale / Naušnice</p>
                  <OptionGrid options={ACCESSORIES} value={cfg.accessories || ""} onChange={(v) => set("accessories", v)} columns={3} />
                </div>

                {cfg.accessories && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Boja dodatka</p>
                    <div className="flex flex-wrap gap-2">
                      {ACCESSORY_COLORS.map((c) => (
                        <ColorSwatch key={c.hex} {...c} selected={cfg.accessoriesColor === c.hex} onClick={() => set("accessoriesColor", c.hex)} />
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              {/* ── Tab: Boje ── */}
              <TabsContent value="boje" className="p-5 space-y-5 mt-0">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Pozadina</p>
                  <div className="flex flex-wrap gap-2">
                    {BG_COLORS.map((c) => (
                      <ColorSwatch key={c.hex} {...c} selected={cfg.backgroundColor === c.hex} onClick={() => set("backgroundColor", c.hex)} />
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Odjeća</p>
                  <div className="flex flex-wrap gap-2">
                    {CLOTHING_COLORS.map((c) => (
                      <ColorSwatch key={c.hex} {...c} selected={cfg.clothingColor === c.hex} onClick={() => set("clothingColor", c.hex)} />
                    ))}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t flex gap-3 items-center justify-between bg-card">
          <p className="text-xs text-muted-foreground hidden sm:block">
            Promjene se odmah vide u pregledu
          </p>
          <div className="flex gap-2 ml-auto">
            <Button variant="outline" onClick={onClose} disabled={saving} data-testid="button-cancel-avatar">
              Odustani
            </Button>
            <Button onClick={handleSave} disabled={saving} data-testid="button-save-avatar" className="shadow-md shadow-primary/20">
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Spremi lik
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
