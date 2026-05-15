import { useState, useCallback, useMemo } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Shuffle, X, Check, Palette, Smile, Scissors, Glasses, Shirt } from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────

export interface AvatarConfig {
  seed: string;
  backgroundColor: string;
  skinColor: string;
  hairStyle: string;
  hairColor: string;
  eyes: string;
  eyebrows: string;
  mouth: string;
  accessories: string;
  accessoriesColor: string;
  clothingColor: string;
  features: string;
}

// ─── URL builder ───────────────────────────────────────────────────────────

export function buildAvatarUrl(cfg: AvatarConfig, overrides: Partial<AvatarConfig> = {}): string {
  const c = { ...cfg, ...overrides };
  const p = new URLSearchParams();
  p.set("seed", c.seed || "custom");
  if (c.backgroundColor && c.backgroundColor !== "transparent") p.set("backgroundColor", c.backgroundColor);
  if (c.skinColor)        p.set("skinColor", c.skinColor);
  if (c.hairStyle)        p.set("hair", c.hairStyle);
  if (c.hairColor)        p.set("hairColor", c.hairColor);
  if (c.eyes)             p.set("eyes", c.eyes);
  if (c.eyebrows)         p.set("eyebrows", c.eyebrows);
  if (c.mouth)            p.set("mouth", c.mouth);
  if (c.accessories)      p.set("accessories", c.accessories);
  if (c.accessoriesColor) p.set("accessoriesColor", c.accessoriesColor);
  if (c.clothingColor)    p.set("clothingColor", c.clothingColor);
  if (c.features)         p.set("features", c.features);
  return `https://api.dicebear.com/9.x/adventurer/svg?${p.toString()}`;
}

export function parseAvatarUrl(url: string | null | undefined): AvatarConfig {
  const defaults: AvatarConfig = {
    seed: "Ucenik",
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
    const [, query] = url.split("?");
    const p = new URLSearchParams(query || "");
    return {
      seed:             p.get("seed")             || defaults.seed,
      backgroundColor:  p.get("backgroundColor")  || defaults.backgroundColor,
      skinColor:        p.get("skinColor")         || defaults.skinColor,
      hairStyle:        p.get("hair")              || defaults.hairStyle,
      hairColor:        p.get("hairColor")         || defaults.hairColor,
      eyes:             p.get("eyes")              || defaults.eyes,
      eyebrows:         p.get("eyebrows")          || defaults.eyebrows,
      mouth:            p.get("mouth")             || defaults.mouth,
      accessories:      p.get("accessories")       || defaults.accessories,
      accessoriesColor: p.get("accessoriesColor")  || defaults.accessoriesColor,
      clothingColor:    p.get("clothingColor")     || defaults.clothingColor,
      features:         p.get("features")          || defaults.features,
    };
  } catch {
    return defaults;
  }
}

// ─── Option data ───────────────────────────────────────────────────────────

const SKIN_COLORS = [
  { hex: "f2d3b1", label: "Svijetla"   },
  { hex: "fdbcb4", label: "Breskva"    },
  { hex: "ecad80", label: "Prirodna"   },
  { hex: "d08b5b", label: "Pšenična"   },
  { hex: "ae5d29", label: "Smeđa"      },
  { hex: "694d3d", label: "Tamna"      },
  { hex: "77311d", label: "Ebonova"    },
  { hex: "fd9841", label: "Zlatna"     },
];

const HAIR_STYLES = [
  "short01","short02","short03","short04","short05","short06",
  "short07","short08","short09","short10","short11","short12",
  "long01","long02","long03","long04","long05","long06",
  "long07","long08","long09","long10","long11","long12",
  "pixie",
];

const HAIR_COLORS = [
  { hex: "0e0e0e", label: "Crna"        },
  { hex: "562306", label: "Tamnosmeđa"  },
  { hex: "6a4e35", label: "Smeđa"       },
  { hex: "a55728", label: "Karamel"     },
  { hex: "d6b370", label: "Zlatna"      },
  { hex: "e8d5a3", label: "Plavuša"     },
  { hex: "c93305", label: "Crvena"      },
  { hex: "ab2a18", label: "Auburn"      },
  { hex: "f4c4d0", label: "Ružičasta"   },
  { hex: "4a90d9", label: "Plava"       },
  { hex: "592454", label: "Ljubičasta"  },
  { hex: "3eac2c", label: "Zelena"      },
  { hex: "ecdcbf", label: "Bijela"      },
  { hex: "b9a05f", label: "Sijeđa"      },
];

const EYE_COUNT   = 26;
const BROW_COUNT  = 15;
const MOUTH_COUNT = 30;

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
  { hex: "f5d269", label: "Zlatna"     },
  { hex: "c0c0c0", label: "Srebrna"    },
  { hex: "222222", label: "Crna"       },
  { hex: "4a90d9", label: "Plava"      },
  { hex: "e74c3c", label: "Crvena"     },
  { hex: "2ecc71", label: "Zelena"     },
  { hex: "ff69b4", label: "Ružičasta"  },
  { hex: "e67e22", label: "Narančasta" },
];

const BG_COLORS = [
  { hex: "b6e3f4", label: "Nebeska"    },
  { hex: "ffdfbf", label: "Breskva"    },
  { hex: "d1d4f9", label: "Lavanda"    },
  { hex: "c0aede", label: "Ljubičasta" },
  { hex: "ffd5dc", label: "Ružičasta"  },
  { hex: "c9e8d1", label: "Menta"      },
  { hex: "fff3b0", label: "Žuta"       },
  { hex: "b2eeeb", label: "Tirkizna"   },
  { hex: "ffffff", label: "Bijela"     },
  { hex: "e8e8e8", label: "Siva"       },
  { hex: "2d2d2d", label: "Tamna"      },
];

const CLOTHING_COLORS = [
  { hex: "5bc0f8", label: "Plava"       },
  { hex: "264f8f", label: "Tamno plava" },
  { hex: "e03c31", label: "Crvena"      },
  { hex: "3cb371", label: "Zelena"      },
  { hex: "f5c518", label: "Žuta"        },
  { hex: "7c4dff", label: "Ljubičasta"  },
  { hex: "ff7043", label: "Narančasta"  },
  { hex: "111111", label: "Crna"        },
  { hex: "f0f0f0", label: "Bijela"      },
  { hex: "7b4f2e", label: "Smeđa"       },
  { hex: "f48fb1", label: "Ružičasta"   },
  { hex: "9e9e9e", label: "Siva"        },
];

const FEATURES = [
  { id: "",           label: "Čisto" },
  { id: "birthmark",  label: "Madeža" },
  { id: "blush",      label: "Rumenilo" },
  { id: "freckles",   label: "Pjegice" },
  { id: "mustache",   label: "Brkovi" },
];

// ─── Category config ───────────────────────────────────────────────────────

type CategoryId = "lice" | "kosa" | "dodaci" | "boje";

const CATEGORIES: { id: CategoryId; label: string; icon: React.ReactNode }[] = [
  { id: "lice",   label: "Lice",    icon: <Smile   size={20} /> },
  { id: "kosa",   label: "Kosa",    icon: <Scissors size={20} /> },
  { id: "dodaci", label: "Dodaci",  icon: <Glasses  size={20} /> },
  { id: "boje",   label: "Boje",    icon: <Palette  size={20} /> },
];

// ─── Small helpers ─────────────────────────────────────────────────────────

function variantId(n: number) {
  return `variant${String(n).padStart(2, "0")}`;
}

/** A colour circle swatch */
function Swatch({ hex, label, selected, onClick }: {
  hex: string; label: string; selected: boolean; onClick: () => void;
}) {
  return (
    <button
      title={label}
      onClick={onClick}
      className={`relative w-9 h-9 rounded-full transition-all duration-150 hover:scale-110 focus:outline-none ${
        selected ? "ring-[3px] ring-offset-2 ring-primary scale-110" : "ring-1 ring-black/10"
      }`}
      style={{ background: hex === "transparent" ? "conic-gradient(#ccc 90deg, white 90deg 180deg, #ccc 180deg 270deg, white 270deg)" : `#${hex}` }}
    >
      {selected && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Check size={14} className="text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]" strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

/** A mini-avatar tile showing a live DiceBear preview for an option */
function AvatarTile({ url, selected, onClick, label }: {
  url: string; selected: boolean; onClick: () => void; label: string;
}) {
  return (
    <button
      title={label}
      onClick={onClick}
      className={`relative flex flex-col items-center rounded-2xl p-1 transition-all duration-150 hover:scale-105 focus:outline-none ${
        selected
          ? "ring-[3px] ring-primary bg-primary/8 scale-105 shadow-lg shadow-primary/20"
          : "ring-1 ring-black/8 bg-white/60 hover:ring-primary/40 hover:bg-primary/5"
      }`}
    >
      <img src={url} alt={label} className="w-full aspect-square rounded-xl" loading="lazy" />
      {selected && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center shadow-md">
          <Check size={10} className="text-white" strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

// ─── Main Dialog ───────────────────────────────────────────────────────────

interface Props {
  open: boolean;
  currentUrl?: string | null;
  onSave: (url: string, cfg: AvatarConfig) => Promise<void>;
  onClose: () => void;
}

export function AvatarCustomizerDialog({ open, currentUrl, onSave, onClose }: Props) {
  const [cfg, setCfg] = useState<AvatarConfig>(() => parseAvatarUrl(currentUrl));
  const [saving, setSaving] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CategoryId>("lice");

  const set = useCallback(<K extends keyof AvatarConfig>(key: K, val: AvatarConfig[K]) => {
    setCfg((prev) => ({ ...prev, [key]: val }));
  }, []);

  const randomize = () => {
    const rand = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    setCfg({
      seed: Math.random().toString(36).slice(2, 8),
      backgroundColor: rand(BG_COLORS).hex,
      skinColor:        rand(SKIN_COLORS).hex,
      hairStyle:        rand(HAIR_STYLES),
      hairColor:        rand(HAIR_COLORS).hex,
      eyes:             variantId(Math.ceil(Math.random() * EYE_COUNT)),
      eyebrows:         variantId(Math.ceil(Math.random() * BROW_COUNT)),
      mouth:            variantId(Math.ceil(Math.random() * MOUTH_COUNT)),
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
    } finally {
      setSaving(false);
    }
  };

  const previewUrl = useMemo(() => buildAvatarUrl(cfg), [cfg]);

  // Generate mini-avatar URLs for each option so users see real previews
  const eyeOptions = useMemo(() =>
    Array.from({ length: EYE_COUNT }, (_, i) => {
      const id = variantId(i + 1);
      return { id, url: buildAvatarUrl(cfg, { eyes: id }) };
    }), [cfg.skinColor, cfg.hairStyle, cfg.hairColor, cfg.backgroundColor]);

  const browOptions = useMemo(() =>
    Array.from({ length: BROW_COUNT }, (_, i) => {
      const id = variantId(i + 1);
      return { id, url: buildAvatarUrl(cfg, { eyebrows: id }) };
    }), [cfg.skinColor, cfg.hairStyle, cfg.hairColor, cfg.backgroundColor]);

  const mouthOptions = useMemo(() =>
    Array.from({ length: MOUTH_COUNT }, (_, i) => {
      const id = variantId(i + 1);
      return { id, url: buildAvatarUrl(cfg, { mouth: id }) };
    }), [cfg.skinColor, cfg.hairStyle, cfg.hairColor, cfg.backgroundColor]);

  const hairOptions = useMemo(() =>
    HAIR_STYLES.map((id) => ({ id, url: buildAvatarUrl(cfg, { hairStyle: id }) })),
    [cfg.skinColor, cfg.hairColor, cfg.backgroundColor]);

  const accessoryOptions = useMemo(() =>
    ACCESSORIES.map((a) => ({ ...a, url: buildAvatarUrl(cfg, { accessories: a.id }) })),
    [cfg.skinColor, cfg.hairStyle, cfg.hairColor, cfg.backgroundColor, cfg.accessoriesColor]);

  const featureOptions = useMemo(() =>
    FEATURES.map((f) => ({ ...f, url: buildAvatarUrl(cfg, { features: f.id }) })),
    [cfg.skinColor, cfg.hairStyle, cfg.hairColor, cfg.backgroundColor]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="p-0 gap-0 overflow-hidden rounded-3xl border-0 shadow-2xl"
        style={{ maxWidth: 480, width: "100%" }}
        hideCloseButton
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <h2 className="text-lg font-bold">Uredi lik</h2>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full text-muted-foreground hover:text-foreground"
              onClick={randomize}
              data-testid="button-randomize-avatar"
              title="Slučajno"
            >
              <Shuffle size={18} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full text-muted-foreground hover:text-foreground"
              onClick={onClose}
            >
              <X size={18} />
            </Button>
          </div>
        </div>

        {/* ── Live preview ── */}
        <div className="flex justify-center py-4 bg-gradient-to-b from-secondary/30 to-transparent">
          <div
            className="relative w-36 h-36 rounded-full ring-4 ring-white shadow-xl overflow-hidden transition-all duration-300"
            style={{ backgroundColor: cfg.backgroundColor !== "transparent" ? `#${cfg.backgroundColor}` : "#f0f0f0" }}
          >
            <img
              key={previewUrl}
              src={previewUrl}
              alt="Pregled"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* ── Options panel (scrollable) ── */}
        <div className="overflow-y-auto px-4 pb-2" style={{ maxHeight: 340, minHeight: 280 }}>

          {activeCategory === "lice" && (
            <div className="space-y-5 py-2">
              {/* Skin tone */}
              <section>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">Ton kože</p>
                <div className="flex flex-wrap gap-2.5">
                  {SKIN_COLORS.map((c) => (
                    <Swatch key={c.hex} {...c} selected={cfg.skinColor === c.hex} onClick={() => set("skinColor", c.hex)} />
                  ))}
                </div>
              </section>
              {/* Eyes */}
              <section>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">Oči</p>
                <div className="grid grid-cols-6 gap-1.5">
                  {eyeOptions.map((o) => (
                    <AvatarTile key={o.id} url={o.url} label={`Oči ${o.id}`} selected={cfg.eyes === o.id} onClick={() => set("eyes", o.id)} />
                  ))}
                </div>
              </section>
              {/* Eyebrows */}
              <section>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">Obrve</p>
                <div className="grid grid-cols-6 gap-1.5">
                  {browOptions.map((o) => (
                    <AvatarTile key={o.id} url={o.url} label={`Obrve ${o.id}`} selected={cfg.eyebrows === o.id} onClick={() => set("eyebrows", o.id)} />
                  ))}
                </div>
              </section>
              {/* Mouth */}
              <section>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">Usta</p>
                <div className="grid grid-cols-6 gap-1.5">
                  {mouthOptions.map((o) => (
                    <AvatarTile key={o.id} url={o.url} label={`Usta ${o.id}`} selected={cfg.mouth === o.id} onClick={() => set("mouth", o.id)} />
                  ))}
                </div>
              </section>
              {/* Features */}
              <section>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">Detalj lica</p>
                <div className="grid grid-cols-5 gap-1.5">
                  {featureOptions.map((o) => (
                    <AvatarTile key={o.id} url={o.url} label={o.label} selected={cfg.features === o.id} onClick={() => set("features", o.id)} />
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeCategory === "kosa" && (
            <div className="space-y-5 py-2">
              <section>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">Frizura</p>
                <div className="grid grid-cols-5 gap-2">
                  {hairOptions.map((o) => (
                    <AvatarTile key={o.id} url={o.url} label={o.id} selected={cfg.hairStyle === o.id} onClick={() => set("hairStyle", o.id)} />
                  ))}
                </div>
              </section>
              <section>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">Boja kose</p>
                <div className="flex flex-wrap gap-2.5">
                  {HAIR_COLORS.map((c) => (
                    <Swatch key={c.hex} {...c} selected={cfg.hairColor === c.hex} onClick={() => set("hairColor", c.hex)} />
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeCategory === "dodaci" && (
            <div className="space-y-5 py-2">
              <section>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">Naočale & naušnice</p>
                <div className="grid grid-cols-5 gap-2">
                  {accessoryOptions.map((o) => (
                    <AvatarTile key={o.id} url={o.url} label={o.label} selected={cfg.accessories === o.id} onClick={() => set("accessories", o.id)} />
                  ))}
                </div>
              </section>
              {cfg.accessories && (
                <section>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">Boja dodatka</p>
                  <div className="flex flex-wrap gap-2.5">
                    {ACCESSORY_COLORS.map((c) => (
                      <Swatch key={c.hex} {...c} selected={cfg.accessoriesColor === c.hex} onClick={() => set("accessoriesColor", c.hex)} />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {activeCategory === "boje" && (
            <div className="space-y-5 py-2">
              <section>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">Pozadina</p>
                <div className="flex flex-wrap gap-2.5">
                  {BG_COLORS.map((c) => (
                    <Swatch key={c.hex} {...c} selected={cfg.backgroundColor === c.hex} onClick={() => set("backgroundColor", c.hex)} />
                  ))}
                </div>
              </section>
              <section>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">Odjeća</p>
                <div className="flex flex-wrap gap-2.5">
                  {CLOTHING_COLORS.map((c) => (
                    <Swatch key={c.hex} {...c} selected={cfg.clothingColor === c.hex} onClick={() => set("clothingColor", c.hex)} />
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>

        {/* ── Bottom category bar ── */}
        <div className="border-t bg-card">
          <div className="grid grid-cols-4 gap-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                data-testid={`tab-category-${cat.id}`}
                className={`flex flex-col items-center gap-1 py-3 transition-all ${
                  activeCategory === cat.id
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <div className={`transition-transform ${activeCategory === cat.id ? "scale-110" : ""}`}>
                  {cat.icon}
                </div>
                <span className={`text-[10px] font-semibold ${activeCategory === cat.id ? "text-primary" : ""}`}>
                  {cat.label}
                </span>
                {activeCategory === cat.id && (
                  <div className="w-5 h-0.5 rounded-full bg-primary -mt-0.5" />
                )}
              </button>
            ))}
          </div>

          {/* Save button */}
          <div className="px-4 pb-4 pt-2">
            <Button
              className="w-full rounded-2xl h-11 text-base font-semibold shadow-lg shadow-primary/25"
              onClick={handleSave}
              disabled={saving}
              data-testid="button-save-avatar"
            >
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Spremi lik
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
