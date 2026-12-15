import { useState } from "react";
import { useTheme } from "../context/ThemeContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useActivityStore } from "../store/activityStore.js";
import { wallpapers, DEFAULT_WALLPAPER } from "../config/wallpapers.js";
import { env } from "../config/env.js";
import { AUTH_DEMO_WARNING } from "../context/AuthContext.jsx";
import Modal from "../components/ui/Modal.jsx";

const themeOptions = [
  { value: "dark", label: "Dark", hint: "Deep navy and violet" },
  { value: "light", label: "Light", hint: "Bright and clean" },
  { value: "system", label: "System", hint: "Follow your device" },
];

export default function SettingsApp() {
  const { theme, setTheme, wallpaper, setWallpaper } = useTheme();
  const { showToast } = useToast();
  const clearActivity = useActivityStore((state) => state.clearActivity);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const isPreset = wallpapers.some((option) => option.value === wallpaper);
  const customColor = /^#[0-9a-fA-F]{6}$/.test(wallpaper) && !isPreset ? wallpaper : "#2a1f6e";

  const confirmClear = () => {
    clearActivity();
    setIsConfirmOpen(false);
    showToast("Activity history cleared", "success");
  };

  return (
    <div className="app">
      <div className="app__main scroll settings">
        <section className="settings__section" aria-labelledby="settings-theme">
          <h3 id="settings-theme">Theme</h3>
          <p className="hint">Choose how Nebula OS looks.</p>

          <div className="settings__themes" role="radiogroup" aria-labelledby="settings-theme">
            {themeOptions.map((option) => (
              <label key={option.value} className={"settings__theme" + (theme === option.value ? " settings__theme--active" : "")}>
                <input
                  type="radio"
                  name="theme"
                  checked={theme === option.value}
                  onChange={() => setTheme(option.value)}
                />
                <span className="settings__theme-name">{option.label}</span>
                <span className="hint">{option.hint}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="settings__section" aria-labelledby="settings-wallpaper">
          <h3 id="settings-wallpaper">Wallpaper</h3>
          <p className="hint">Pick a background for the desktop, or choose your own color.</p>

          <div className="settings__wallpapers">
            {wallpapers.map((option) => (
              <button
                key={option.id}
                type="button"
                className={"settings__swatch " + (wallpaper === option.value ? "settings__swatch--active" : "")}
                style={{ background: option.value }}
                onClick={() => setWallpaper(option.value)}
                aria-pressed={wallpaper === option.value}
                aria-label={"Set wallpaper to " + option.name}
              >
                <span className="settings__swatch-label">{option.name}</span>
              </button>
            ))}
          </div>

          <div className="row settings__custom">
            <label htmlFor="custom-wallpaper">Custom color</label>
            <input id="custom-wallpaper" type="color" value={customColor} onChange={(e) => setWallpaper(e.target.value)} />
            <button type="button" className="btn btn--sm" onClick={() => setWallpaper(DEFAULT_WALLPAPER)}>
              Reset wallpaper
            </button>
          </div>
        </section>

        <section className="settings__section" aria-labelledby="settings-data">
          <h3 id="settings-data">Data</h3>
          <p className="hint">The dashboard shows your recent activity and app usage. Notes and cart are not touched.</p>
          <button type="button" className="btn btn--danger btn--sm" onClick={() => setIsConfirmOpen(true)}>
            Clear activity history
          </button>
        </section>

        <section className="settings__section" aria-labelledby="settings-about">
          <h3 id="settings-about">About</h3>
          <p className="hint">Nebula OS v{env.appVersion} — a browser based desktop, built with React.</p>
          <p className="hint">{AUTH_DEMO_WARNING}</p>
        </section>
      </div>

      <Modal title="Clear activity history?" isOpen={isConfirmOpen} onClose={() => setIsConfirmOpen(false)}>
        <p>This removes the recent activity list and the app usage counts. It cannot be undone.</p>
        <div className="row">
          <button type="button" className="btn btn--danger" onClick={confirmClear}>Yes, clear it</button>
          <button type="button" className="btn" onClick={() => setIsConfirmOpen(false)}>Cancel</button>
        </div>
      </Modal>
    </div>
  );
}
