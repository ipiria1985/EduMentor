import { useState, useCallback, useMemo } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Shuffle, X, Check, Palette, Smile, Scissors, Glasses } from "lucide-react";
import { buildAvatarUrl, parseAvatarUrl, type AvatarConfig, type Gender } from "./avatar-utils";

export type { AvatarConfig, Gender };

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

const HAIR_FEMALE = [
  "long01","long02","long03","long04","long05","long06",
  "long07","long08","long09","long10","long11","long12",
  "pixie","short09","short10","short11","short12",
];
const HAIR_MALE = [
  "short01","short02","short03","short04","short05","short06",
  "short07","short08","short09","short10","short11","short12",
  "pixie","long01","long02","long03",
];

const FEMALE_DEFAULTS: Partial<AvatarConfig> = {
  gender: "ženski",
  hairStyle: "long01",
  hairColor: "562306",
  features: "",
  accessories: "",
  clothingColor: "f48fb1",
};
const MALE_DEFAULTS: Partial<AvatarConfig> = {
  gender: "muški",
  hairStyle: "short01",
  hairColor: "0e0e0e",
  features: "",
  accessories: "",
  clothingColor: "264f8f",
};

const HAIR_COLORS = [
  { hex: "0e0e0e", label: "Crna"        },
  { hex: "562306", label: "Tamnosmeđa"  },
  { hex: "6a4e35", label: "Smeđa"       },
  { hex: "a55728", label: "Karamel"     },
  { hex: "d6b370", label: "Zlatna"      },
  { hex: "e8d5a3", label: "Plavuša"     },
  { hex: "c93305", label: "Crvena"      },
  { hex: "ab2a18", label: "Auburn"      },
  { hex: "ecdcbf", label: "Bijela"      },
  { hex: "b9a05f", label: "Sijeđa"      },
];

// Only friendly/cute variants — squinted, angry, or sad-looking ones excluded
const EYES = [
  "variant01","variant02","variant03","variant04","variant05",
  "variant06","variant07","variant08","variant10","variant11",
  "variant17","variant18","variant19","variant20","variant22",
  "variant23","variant24","variant25","variant26",
];

// Simple arched/raised brows only — inward-angled "angry" brows excluded
const EYEBROWS = [
  "variant01","variant02","variant03","variant04","variant05","variant06",
];

// Smiling / neutral mouths only — frowning ones excluded
const MOUTHS = [
  "variant01","variant02","variant03","variant04","variant05",
  "variant06","variant07","variant08","variant09","variant10",
  "variant14","variant15","variant16","variant17","variant18",
  "variant22","variant23","variant26","variant27","variant28",
  "variant29","variant30",
];

const ACCESSORIES = [
  { id: "",          label: "Bez"        },
  { id: "glasses",   label: "Naočale 1"  },
  { id: "glasses2",  label: "Naočale 2"  },
  { id: "glasses3",  label: "Naočale 3"  },
  { id: "glasses4",  label: "Naočale 4"  },
  { id: "glasses5",  label: "Naočale 5"  },
  { id: "earrings",  label: "Naušnice 1" },
  { id: "earrings2", label: "Naušnice 2" },
  { id: "earrings3", label: "Naušnice 3" },
];

const ACCESSORY_COLORS = [
  { hex: "f5d269", label: "Zlatna"      },
  { hex: "c0c0c0", label: "Srebrna"     },
  { hex: "222222", label: "Crna"        },
  { hex: "4a90d9", label: "Plava"       },
  { hex: "e74c3c", label: "Crvena"      },
  { hex: "2ecc71", label: "Zelena"      },
  { hex: "ff69b4", label: "Ružičasta"   },
  { hex: "e67e22", label: "Narančasta"  },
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
  { id: "",          label: "Čisto"    },
  { id: "birthmark", label: "Madeža"   },
  { id: "blush",     label: "Rumenilo" },
  { id: "freckles",  label: "Pjegice"  },
];

type CategoryId = "lice" | "kosa" | "dodaci" | "boje";

const CATEGORIES: { id: CategoryId; label: string; icon: React.ReactNode }[] = [
  { id: "lice",   label: "Lice",   icon: <Smile    size={20} /> },
  { id: "kosa",   label: "Kosa",   icon: <Scissors size={20} /> },
  { id: "dodaci", label: "Dodaci", icon: <Glasses  size={20} /> },
  { id: "boje",   label: "Boje",   icon: <Palette  size={20} /> },
];

// ─── Small helpers ─────────────────────────────────────────────────────────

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
      style={{ background: `#${hex}` }}
    >
      {selected && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Check size={14} className="text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]" strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

function AvatarTile({ url, selected, onClick, label }: {
  url: string; selected: boolean; onClick: () => void; label: string;
}) {
  return (
    <button
      title={label}
      onClick={onClick}
      className={`relative rounded-2xl p-1 transition-all duration-150 hover:scale-105 focus:outline-none ${
        selected
          ? "ring-[3px] ring-primary bg-primary/5 scale-105 shadow-lg shadow-primary/20"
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

  const switchGender = (gender: Gender) => {
    const patch = gender === "ženski" ? FEMALE_DEFAULTS : MALE_DEFAULTS;
    setCfg((prev) => ({ ...prev, ...patch }));
  };

  const randomize = () => {
    const rand = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    const pool = cfg.gender === "ženski" ? HAIR_FEMALE : HAIR_MALE;
    setCfg((prev) => ({
      ...prev,
      seed:             Math.random().toString(36).slice(2, 8),
      backgroundColor:  rand(BG_COLORS).hex,
      skinColor:        rand(SKIN_COLORS).hex,
      hairStyle:        rand(pool),
      hairColor:        rand(HAIR_COLORS).hex,
      eyes:             rand(EYES),
      eyebrows:         rand(EYEBROWS),
      mouth:            rand(MOUTHS),
      accessories:      rand(ACCESSORIES).id,
      accessoriesColor: rand(ACCESSORY_COLORS).hex,
      clothingColor:    rand(CLOTHING_COLORS).hex,
      features:         rand(FEATURES).id,
    }));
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
  const hairPool = cfg.gender === "ženski" ? HAIR_FEMALE : HAIR_MALE;

  const eyeOptions = useMemo(() =>
    EYES.map((id) => ({ id, url: buildAvatarUrl(cfg, { eyes: id }) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cfg.skinColor, cfg.hairStyle, cfg.hairColor, cfg.backgroundColor]);

  const browOptions = useMemo(() =>
    EYEBROWS.map((id) => ({ id, url: buildAvatarUrl(cfg, { eyebrows: id }) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cfg.skinColor, cfg.hairStyle, cfg.hairColor, cfg.backgroundColor]);

  const mouthOptions = useMemo(() =>
    MOUTHS.map((id) => ({ id, url: buildAvatarUrl(cfg, { mouth: id }) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cfg.skinColor, cfg.hairStyle, cfg.hairColor, cfg.backgroundColor]);

  const hairOptions = useMemo(() =>
    hairPool.map((id) => ({ id, url: buildAvatarUrl(cfg, { hairStyle: id }) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cfg.skinColor, cfg.hairColor, cfg.backgroundColor, cfg.gender]);

  const accessoryOptions = useMemo(() =>
    ACCESSORIES.map((a) => ({ ...a, url: buildAvatarUrl(cfg, { accessories: a.id }) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cfg.skinColor, cfg.hairStyle, cfg.hairColor, cfg.backgroundColor, cfg.accessoriesColor]);

  const featureOptions = useMemo(() =>
    FEATURES.map((f) => ({ ...f, url: buildAvatarUrl(cfg, { features: f.id }) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cfg.skinColor, cfg.hairStyle, cfg.hairColor, cfg.backgroundColor]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="p-0 gap-0 overflow-hidden rounded-3xl border-0 shadow-2xl"
        style={{ maxWidth: 480, width: "100%" }}
        hideCloseButton
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-5 pt-5 pb-2">
          <h2 className="text-lg font-bold">Uredi lik</h2>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost" size="icon"
              className="rounded-full text-muted-foreground hover:text-foreground"
              onClick={randomize}
              title="Slučajno"
              data-testid="button-randomize-avatar"
            >
              <Shuffle size={17} />
            </Button>
            <Button
              variant="ghost" size="icon"
              className="rounded-full text-muted-foreground hover:text-foreground"
              onClick={onClose}
            >
              <X size={17} />
            </Button>
          </div>
        </div>

        {/* ── Gender toggle ── */}
        <div className="flex justify-center px-5 pb-3">
          <div className="flex gap-1 p-1 bg-secondary rounded-2xl">
            {(["ženski", "muški"] as Gender[]).map((g) => {
              const active = cfg.gender === g;
              return (
                <button
                  key={g}
                  onClick={() => switchGender(g)}
                  data-testid={`button-gender-${g}`}
                  className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    active
                      ? "bg-card shadow-md text-foreground scale-[1.02]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className="text-base">{g === "ženski" ? "👧" : "👦"}</span>
                  {g === "ženski" ? "Ženski" : "Muški"}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Live preview ── */}
        <div className="flex justify-center py-3 bg-gradient-to-b from-secondary/30 to-transparent">
          <div
            className="w-32 h-32 rounded-full ring-4 ring-white shadow-xl overflow-hidden transition-all duration-300"
            style={{ backgroundColor: cfg.backgroundColor !== "transparent" ? `#${cfg.backgroundColor}` : "#f0f0f0" }}
          >
            <img key={previewUrl} src={previewUrl} alt="Pregled" className="w-full h-full object-contain" />
          </div>
        </div>

        {/* ── Options panel ── */}
        <div className="overflow-y-auto px-4 pb-2" style={{ maxHeight: 300, minHeight: 250 }}>

          {activeCategory === "lice" && (
            <div className="space-y-5 py-2">
              <section>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">Ton kože</p>
                <div className="flex flex-wrap gap-2.5">
                  {SKIN_COLORS.map((c) => (
                    <Swatch key={c.hex} {...c} selected={cfg.skinColor === c.hex} onClick={() => set("skinColor", c.hex)} />
                  ))}
                </div>
              </section>
              <section>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">Oči</p>
                <div className="grid grid-cols-6 gap-1.5">
                  {eyeOptions.map((o) => (
                    <AvatarTile key={o.id} url={o.url} label={`Oči ${o.id}`} selected={cfg.eyes === o.id} onClick={() => set("eyes", o.id)} />
                  ))}
                </div>
              </section>
              <section>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">Obrve</p>
                <div className="grid grid-cols-6 gap-1.5">
                  {browOptions.map((o) => (
                    <AvatarTile key={o.id} url={o.url} label={`Obrve ${o.id}`} selected={cfg.eyebrows === o.id} onClick={() => set("eyebrows", o.id)} />
                  ))}
                </div>
              </section>
              <section>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">Usta</p>
                <div className="grid grid-cols-6 gap-1.5">
                  {mouthOptions.map((o) => (
                    <AvatarTile key={o.id} url={o.url} label={`Usta ${o.id}`} selected={cfg.mouth === o.id} onClick={() => set("mouth", o.id)} />
                  ))}
                </div>
              </section>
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
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">
                  Frizura — {cfg.gender === "ženski" ? "ženske" : "muške"} opcije
                </p>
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

        {/* ── Bottom nav bar ── */}
        <div className="border-t bg-card">
          <div className="grid grid-cols-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                data-testid={`tab-category-${cat.id}`}
                className={`flex flex-col items-center gap-1 py-3 transition-all ${
                  activeCategory === cat.id ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <div className={`transition-transform duration-150 ${activeCategory === cat.id ? "scale-110" : ""}`}>
                  {cat.icon}
                </div>
                <span className="text-[10px] font-semibold">{cat.label}</span>
                {activeCategory === cat.id && <div className="w-5 h-0.5 rounded-full bg-primary -mt-0.5" />}
              </button>
            ))}
          </div>

          <div className="px-4 pb-4 pt-1">
            <Button
              className="w-full rounded-2xl h-11 text-base font-semibold shadow-lg shadow-primary/20"
              onClick={handleSave}
              disabled={saving}
              data-testid="button-save-avatar"
            >
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Spremi lik
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
