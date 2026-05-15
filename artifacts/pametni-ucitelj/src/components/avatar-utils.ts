export type Gender = "ženski" | "muški";

export interface AvatarConfig {
  gender: Gender;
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

const HAIR_MALE_SHORT = ["short01","short02","short03","short04","short05","short06","short07","short08"];

export function parseAvatarUrl(url: string | null | undefined): AvatarConfig {
  const defaults: AvatarConfig = {
    gender: "ženski",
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
    clothingColor: "f48fb1",
    features: "",
  };
  if (!url || !url.includes("dicebear")) return defaults;
  try {
    const [, query] = url.split("?");
    const p = new URLSearchParams(query || "");
    const hairStyle = p.get("hair") || defaults.hairStyle;
    const gender: Gender = HAIR_MALE_SHORT.includes(hairStyle) ? "muški" : "ženski";
    return {
      gender,
      seed:             p.get("seed")             || defaults.seed,
      backgroundColor:  p.get("backgroundColor")  || defaults.backgroundColor,
      skinColor:        p.get("skinColor")         || defaults.skinColor,
      hairStyle,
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
