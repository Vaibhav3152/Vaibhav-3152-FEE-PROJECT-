import {
  openWindow,
  focusWindow,
  closeWindow,
  minimizeWindow,
  toggleMaximizeWindow,
  moveWindow,
  topZIndex,
  getFocusedId,
  getNextWindowId,
} from "../../utils/windows.js";

const notes = { id: "notes", name: "Notes", width: 400, height: 300 };
const shop = { id: "shop", name: "Shop", width: 700, height: 500, route: "/shop" };

describe("window manager functions", () => {
  test("opening an app adds a window on top", () => {
    const state = openWindow([], notes, "");
    expect(state).toHaveLength(1);
    expect(state[0]).toMatchObject({ id: "notes", title: "Notes", isMinimized: false, isMaximized: false, zIndex: 1 });
  });

  test("opening the same app again does NOT create a duplicate window", () => {
    let state = openWindow([], notes, "");
    state = openWindow(state, shop, "/shop");
    state = openWindow(state, notes, "");
    expect(state.filter((w) => w.id === "notes")).toHaveLength(1);
    expect(state).toHaveLength(2);
  });

  test("re-opening brings the window to the front and restores it if minimized", () => {
    let state = openWindow([], notes, "");
    state = openWindow(state, shop, "/shop");
    state = minimizeWindow(state, "notes");
    state = openWindow(state, notes, "");
    const win = state.find((w) => w.id === "notes");
    expect(win.isMinimized).toBe(false);
    expect(win.zIndex).toBeGreaterThan(state.find((w) => w.id === "shop").zIndex);
  });

  test("re-opening a route app updates the page the window shows", () => {
    let state = openWindow([], shop, "/shop");
    state = openWindow(state, shop, "/shop/cart");
    expect(state[0].path).toBe("/shop/cart");
  });

  test("focus raises the window; focusing an unknown id changes nothing", () => {
    let state = openWindow(openWindow([], notes, ""), shop, "/shop");
    state = focusWindow(state, "notes");
    expect(getFocusedId(state)).toBe("notes");
    expect(focusWindow(state, "nope")).toBe(state);
  });

  test("close removes only that window", () => {
    const state = closeWindow(openWindow(openWindow([], notes, ""), shop, "/shop"), "notes");
    expect(state.map((w) => w.id)).toEqual(["shop"]);
  });

  test("minimize and toggleMaximize only change the chosen window", () => {
    let state = openWindow(openWindow([], notes, ""), shop, "/shop");
    state = minimizeWindow(state, "notes");
    state = toggleMaximizeWindow(state, "shop");
    expect(state.find((w) => w.id === "notes").isMinimized).toBe(true);
    expect(state.find((w) => w.id === "shop")).toMatchObject({ isMaximized: true, isMinimized: false });
    state = toggleMaximizeWindow(state, "shop");
    expect(state.find((w) => w.id === "shop").isMaximized).toBe(false);
  });

  test("move updates x and y", () => {
    const state = moveWindow(openWindow([], notes, ""), "notes", 5, 7);
    expect(state[0]).toMatchObject({ x: 5, y: 7 });
  });

  test("the functions never change the old state array", () => {
    const state = openWindow([], notes, "");
    const frozen = JSON.stringify(state);
    moveWindow(state, "notes", 1, 1);
    expect(JSON.stringify(state)).toBe(frozen);
  });
});

describe("window helpers", () => {
  test("a new window never gets bigger than the screen", () => {
    window.innerWidth = 400;
    window.innerHeight = 500;
    const win = openWindow([], { id: "x", name: "X", width: 900, height: 900 }, "")[0];
    expect(win.width).toBeLessThanOrEqual(400);
    expect(win.height).toBeLessThanOrEqual(500);
  });

  test("new windows cascade, then start over so they never leave the screen", () => {
    const many = Array.from({ length: 8 }, (_, i) => ({ zIndex: i + 1 }));
    expect(openWindow(many, notes, "")[8].x).toBe(openWindow([], notes, "")[0].x);
  });

  test("topZIndex is one more than the highest", () => {
    expect(topZIndex([])).toBe(1);
    expect(topZIndex([{ zIndex: 4 }, { zIndex: 9 }])).toBe(10);
  });

  test("getFocusedId ignores minimized windows", () => {
    expect(getFocusedId([])).toBeNull();
    expect(getFocusedId([{ id: "a", zIndex: 5, isMinimized: true }, { id: "b", zIndex: 2, isMinimized: false }])).toBe("b");
    expect(getFocusedId([{ id: "a", zIndex: 5, isMinimized: true }])).toBeNull();
  });

  describe("getNextWindowId (Alt+Tab)", () => {
    const wins = [
      { id: "a", zIndex: 1, isMinimized: false },
      { id: "b", zIndex: 2, isMinimized: false },
      { id: "c", zIndex: 3, isMinimized: false },
    ];

    test("forward goes to the window just behind the top one", () => {
      expect(getNextWindowId(wins, 1)).toBe("b");
    });

    test("backward brings the bottom window up (wraps around)", () => {
      expect(getNextWindowId(wins, -1)).toBe("a");
    });

    test("returns null when there are no windows and the top one when all are minimized", () => {
      expect(getNextWindowId([], 1)).toBeNull();
      expect(getNextWindowId(wins.map((w) => ({ ...w, isMinimized: true })), 1)).toBe("c");
    });
  });
});
