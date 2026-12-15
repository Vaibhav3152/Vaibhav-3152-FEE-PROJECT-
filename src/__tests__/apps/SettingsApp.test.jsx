import { screen, within, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SettingsApp from "../../apps/SettingsApp.jsx";
import { useActivityStore } from "../../store/activityStore.js";
import { wallpapers, DEFAULT_WALLPAPER } from "../../config/wallpapers.js";
import { renderWithProviders } from "../../test/renderWithProviders.jsx";

describe("SettingsApp: theme", () => {
  test("Dark is selected by default; choosing Light changes the whole page and is remembered", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsApp />);
    expect(screen.getByRole("radio", { name: /Dark/ })).toBeChecked();

    await user.click(screen.getByRole("radio", { name: /Light/ }));
    expect(screen.getByRole("radio", { name: /Light/ })).toBeChecked();
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(JSON.parse(window.localStorage.getItem("nebula-theme"))).toBe("light");
  });

  test("System follows the device setting", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsApp />);
    await user.click(screen.getByRole("radio", { name: /System/ }));
    expect(["dark", "light"]).toContain(document.documentElement.getAttribute("data-theme"));
    expect(JSON.parse(window.localStorage.getItem("nebula-theme"))).toBe("system");
  });
});

describe("SettingsApp: wallpaper", () => {
  test("every preset is a toggle button; clicking one selects and saves it", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsApp />);
    const target = wallpapers.find((w) => w.value !== DEFAULT_WALLPAPER);

    const button = screen.getByRole("button", { name: "Set wallpaper to " + target.name });
    expect(button).toHaveAttribute("aria-pressed", "false");
    await user.click(button);

    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(JSON.parse(window.localStorage.getItem("nebula-wallpaper"))).toBe(target.value);
  });

  test("a custom colour is applied, and Reset brings the default back", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsApp />);

    fireEvent.change(screen.getByLabelText("Custom color"), { target: { value: "#ff0000" } });
    expect(JSON.parse(window.localStorage.getItem("nebula-wallpaper"))).toBe("#ff0000");

    await user.click(screen.getByRole("button", { name: "Reset wallpaper" }));
    expect(JSON.parse(window.localStorage.getItem("nebula-wallpaper"))).toBe(DEFAULT_WALLPAPER);
  });

  test("a tampered value in localStorage is ignored instead of being used", () => {
    window.localStorage.setItem("nebula-wallpaper", JSON.stringify("url(javascript:alert(1))"));
    renderWithProviders(<SettingsApp />);
    const pressed = screen.getAllByRole("button", { pressed: true });
    expect(pressed.length).toBeGreaterThanOrEqual(1);
    expect(pressed[0]).toHaveAttribute("aria-label", expect.stringContaining("Set wallpaper"));
  });
});

describe("SettingsApp: data and about", () => {
  test("clearing the history asks first, and Cancel keeps it", async () => {
    const user = userEvent.setup();
    useActivityStore.getState().logActivity("Something", "app");
    renderWithProviders(<SettingsApp />);

    await user.click(screen.getByRole("button", { name: "Clear activity history" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancel" }));
    expect(useActivityStore.getState().activity).toHaveLength(1);
  });

  test("confirming clears activity and usage counts", async () => {
    const user = userEvent.setup();
    useActivityStore.getState().logActivity("Something", "app");
    useActivityStore.getState().recordLaunch("notes");
    renderWithProviders(<SettingsApp />);

    await user.click(screen.getByRole("button", { name: "Clear activity history" }));
    await user.click(screen.getByRole("button", { name: "Yes, clear it" }));
    expect(useActivityStore.getState().activity).toEqual([]);
    expect(useActivityStore.getState().launches).toEqual({});
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  test("the About section shows the version and the demo-auth warning", () => {
    renderWithProviders(<SettingsApp />);
    expect(screen.getByText(/Nebula OS vtest/)).toBeInTheDocument();
    expect(screen.getByText(/demo|not secure|not production/i, { selector: "p.hint" })).toBeInTheDocument();
  });
});
