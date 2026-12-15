import { renderHook, act } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { useWindowManager, ownsPath } from "../../hooks/useWindowManager.js";
import { useWindowAnnouncements } from "../../hooks/useWindowAnnouncements.js";
import { useActivityStore } from "../../store/activityStore.js";

const apps = [
  { id: "notes", name: "Notes", width: 300, height: 200 },
  { id: "shop", name: "Shop", route: "/shop", width: 400, height: 300 },
  { id: "register", name: "Register", route: "/register", width: 400, height: 300 },
];

// the hook needs a router, and we also want to READ the current address
const wrapper = ({ children }) => <MemoryRouter initialEntries={["/"]}>{children}</MemoryRouter>;
function setup() {
  return renderHook(() => ({ manager: useWindowManager(apps), location: useLocation() }), { wrapper });
}
const ids = (result) => result.current.manager.windows.map((w) => w.id);

beforeEach(() => useActivityStore.getState().clearActivity());

describe("ownsPath", () => {
  test("an app owns its route and everything under it, but not look-alikes", () => {
    const shop = apps[1];
    expect(ownsPath(shop, "/shop")).toBe(true);
    expect(ownsPath(shop, "/shop/cart")).toBe(true);
    expect(ownsPath(shop, "/shopping")).toBe(false);
    expect(ownsPath(apps[0], "/anything")).toBe(false); // apps without a route own nothing
  });
});

describe("useWindowManager", () => {
  test("starts with no windows", () => {
    const { result } = setup();
    expect(result.current.manager.windows).toEqual([]);
    expect(result.current.manager.focusedId).toBeNull();
  });

  test("opening a plain app creates one focused window and counts one launch", () => {
    const { result } = setup();
    act(() => { result.current.manager.openApp("notes"); });
    expect(ids(result)).toEqual(["notes"]);
    expect(result.current.manager.focusedId).toBe("notes");
    expect(useActivityStore.getState().launches).toEqual({ notes: 1 });
  });

  test("NO DUPLICATES: opening the same app again focuses it, and counts no new launch", () => {
    const { result } = setup();
    act(() => { result.current.manager.openApp("notes"); });
    act(() => { result.current.manager.openApp("shop"); });
    act(() => { result.current.manager.openApp("notes"); });

    expect(ids(result).sort()).toEqual(["notes", "shop"]);
    expect(result.current.manager.focusedId).toBe("notes");
    expect(useActivityStore.getState().launches).toEqual({ notes: 1, shop: 1 });
  });

  test("opening an unknown app returns false and changes nothing", () => {
    const { result } = setup();
    let ok;
    act(() => { ok = result.current.manager.openApp("ghost"); });
    expect(ok).toBe(false);
    expect(ids(result)).toEqual([]);
  });

  test("ROUTING: opening a routed app changes the address, and the window shows that page", () => {
    const { result } = setup();
    act(() => { result.current.manager.openApp("register", "/register/login"); });
    expect(result.current.location.pathname).toBe("/register/login");
    expect(result.current.manager.windows[0]).toMatchObject({ id: "register", path: "/register/login" });
  });

  test("ROUTING: focusing a window moves the address to that window's page", () => {
    const { result } = setup();
    act(() => { result.current.manager.openApp("shop", "/shop/cart"); });
    act(() => { result.current.manager.openApp("notes"); });
    expect(result.current.location.pathname).toBe("/"); // plain apps live at "/"

    act(() => { result.current.manager.focusWindow("shop"); });
    expect(result.current.location.pathname).toBe("/shop/cart");
  });

  test("closing a window removes it, and returns the address to / when it owned the address", () => {
    const { result } = setup();
    act(() => { result.current.manager.openApp("shop"); });
    expect(result.current.location.pathname).toBe("/shop");

    act(() => { result.current.manager.closeWindow("shop"); });
    expect(ids(result)).toEqual([]);
    expect(result.current.location.pathname).toBe("/");
  });

  test("re-opening after close counts as a new launch", () => {
    const { result } = setup();
    act(() => { result.current.manager.openApp("notes"); });
    act(() => { result.current.manager.closeWindow("notes"); });
    act(() => { result.current.manager.openApp("notes"); });
    expect(useActivityStore.getState().launches.notes).toBe(2);
  });

  test("minimize, maximize and move update the window", () => {
    const { result } = setup();
    act(() => { result.current.manager.openApp("notes"); });
    act(() => { result.current.manager.minimizeWindow("notes"); });
    expect(result.current.manager.windows[0].isMinimized).toBe(true);
    act(() => { result.current.manager.maximizeWindow("notes"); });
    expect(result.current.manager.windows[0].isMaximized).toBe(true);
    act(() => { result.current.manager.moveWindow("notes", 77, 88); });
    expect(result.current.manager.windows[0]).toMatchObject({ x: 77, y: 88 });
  });

  test("taskbar toggle: minimizes the front window, restores a minimized one, raises one that is behind", () => {
    const { result } = setup();
    act(() => { result.current.manager.openApp("notes"); });
    act(() => { result.current.manager.openApp("shop"); });

    act(() => { result.current.manager.toggleFromTaskbar("shop"); }); // front -> minimize
    expect(result.current.manager.windows.find((w) => w.id === "shop").isMinimized).toBe(true);

    act(() => { result.current.manager.toggleFromTaskbar("shop"); }); // minimized -> restore
    expect(result.current.manager.windows.find((w) => w.id === "shop").isMinimized).toBe(false);
    expect(result.current.manager.focusedId).toBe("shop");

    act(() => { result.current.manager.toggleFromTaskbar("notes"); }); // behind -> raise (not minimize)
    expect(result.current.manager.focusedId).toBe("notes");
    expect(result.current.manager.windows.find((w) => w.id === "notes").isMinimized).toBe(false);
  });

  test("switchWindow works like Alt+Tab: forwards toggles between the two latest windows, backwards raises the oldest", () => {
    const { result } = setup();
    act(() => { result.current.manager.openApp("notes"); });
    act(() => { result.current.manager.openApp("shop"); });
    act(() => { result.current.manager.openApp("register"); });
    expect(result.current.manager.focusedId).toBe("register");

    act(() => { result.current.manager.switchWindow(1); });
    expect(result.current.manager.focusedId).toBe("shop"); // the one just behind
    act(() => { result.current.manager.switchWindow(1); });
    expect(result.current.manager.focusedId).toBe("register"); // toggles back

    act(() => { result.current.manager.switchWindow(-1); });
    expect(result.current.manager.focusedId).toBe("notes"); // the bottom one comes up
  });

  test("openAppByName ignores case and spaces, and returns false for unknown names", () => {
    const { result } = setup();
    let a, b;
    act(() => { a = result.current.manager.openAppByName("  NOTES "); });
    act(() => { b = result.current.manager.openAppByName("nothing"); });
    expect(a).toBe(true);
    expect(b).toBe(false);
    expect(ids(result)).toEqual(["notes"]);
  });

  test("ROUTING: reopening an app after closing it works through the address too", () => {
    const { result } = setup();
    act(() => { result.current.manager.openApp("shop"); });
    act(() => { result.current.manager.closeWindow("shop"); });
    act(() => { result.current.manager.openApp("register", "/register"); });
    expect(ids(result)).toEqual(["register"]);
  });
});

describe("useWindowAnnouncements", () => {
  const win = (id, extra = {}) => ({ id, title: id.toUpperCase(), isMinimized: false, ...extra });

  test("announces open, in front, minimized and closed in plain words", () => {
    const { result, rerender } = renderHook(({ windows, focusedId }) => useWindowAnnouncements(windows, focusedId), {
      initialProps: { windows: [], focusedId: null },
    });
    expect(result.current).toBe("");

    rerender({ windows: [win("a")], focusedId: "a" });
    expect(result.current).toBe("A opened");

    rerender({ windows: [win("a"), win("b")], focusedId: "b" });
    expect(result.current).toBe("B opened");

    rerender({ windows: [win("a"), win("b")], focusedId: "a" });
    expect(result.current).toBe("A in front");

    rerender({ windows: [win("a", { isMinimized: true }), win("b")], focusedId: "b" });
    expect(result.current).toBe("A minimized");

    rerender({ windows: [win("b")], focusedId: "b" });
    expect(result.current).toBe("A closed");
  });
});
