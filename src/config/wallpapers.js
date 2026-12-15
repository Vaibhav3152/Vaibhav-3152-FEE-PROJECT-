export const wallpapers = [
  { id: "nebula", name: "Nebula", value: "linear-gradient(135deg, #0a0e27 0%, #1a1457 50%, #3b1a78 100%)" },
  { id: "aurora", name: "Aurora", value: "linear-gradient(135deg, #061a2e 0%, #0d3b66 50%, #2b1f70 100%)" },
  { id: "dusk", name: "Violet dusk", value: "radial-gradient(circle at 20% 15%, #5b2a9e 0%, #140d3a 60%)" },
  { id: "deep", name: "Deep space", value: "radial-gradient(circle at 80% 10%, #1e2a78 0%, #070a1c 65%)" },
  { id: "midnight", name: "Midnight", value: "#232842" },
  { id: "ocean", name: "Ocean", value: "#123b52" },
  { id: "forest", name: "Forest", value: "#1f3a2a" },
  { id: "plum", name: "Plum", value: "#3a2242" },
];

export const DEFAULT_WALLPAPER = wallpapers[0].value;

export function sanitizeWallpaper(value) {
  if (typeof value !== "string") return DEFAULT_WALLPAPER;
  if (/^#[0-9a-fA-F]{6}$/.test(value)) return value;
  return wallpapers.some((w) => w.value === value) ? value : DEFAULT_WALLPAPER;
}
