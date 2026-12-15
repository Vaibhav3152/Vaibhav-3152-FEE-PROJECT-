import { wallpapers, DEFAULT_WALLPAPER, sanitizeWallpaper } from "../../config/wallpapers.js";

describe("sanitizeWallpaper (never trust localStorage)", () => {
  test("accepts our own presets and plain #rrggbb colors", () => {
    expect(sanitizeWallpaper(wallpapers[2].value)).toBe(wallpapers[2].value);
    expect(sanitizeWallpaper("#12ab9F")).toBe("#12ab9F");
  });

  test.each(["url(https://evil.test/track.png)", "red", "#12345", "javascript:alert(1)", "", 5, null, undefined, {}])(
    "replaces %p with the default",
    (value) => {
      expect(sanitizeWallpaper(value)).toBe(DEFAULT_WALLPAPER);
    }
  );
});
