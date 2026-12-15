
export function topZIndex(windows) {
  return Math.max(0, ...windows.map((win) => win.zIndex)) + 1;
}

export function getFocusedId(windows) {
  const visible = windows.filter((win) => !win.isMinimized);
  if (visible.length === 0) return null;
  return visible.reduce((top, win) => (win.zIndex > top.zIndex ? win : top)).id;
}

function makeWindow(app, windows, path) {
  const screenW = typeof window === "undefined" ? 1280 : window.innerWidth;
  const screenH = typeof window === "undefined" ? 800 : window.innerHeight;
  const step = windows.length % 8; // cascade, then start over so it never leaves the screen

  return {
    id: app.id,
    title: app.name,
    icon: app.icon,
    path,
    x: 90 + step * 26,
    y: 50 + step * 26,
    width: Math.min(app.width, Math.max(260, screenW - 24)),
    height: Math.min(app.height, Math.max(220, screenH - 110)),
    isMinimized: false,
    isMaximized: false,
    zIndex: topZIndex(windows),
  };
}

function raise(windows, id, extra = {}) {
  const z = topZIndex(windows);
  return windows.map((win) => (win.id === id ? { ...win, ...extra, isMinimized: false, zIndex: z } : win));
}

export function openWindow(windows, app, path = "") {
  const exists = windows.some((win) => win.id === app.id);
  if (!exists) return [...windows, makeWindow(app, windows, path)];
  return raise(windows, app.id, path === undefined ? {} : { path });
}

export function focusWindow(windows, id) {
  return windows.some((win) => win.id === id) ? raise(windows, id) : windows;
}

export function closeWindow(windows, id) {
  return windows.filter((win) => win.id !== id);
}

export function minimizeWindow(windows, id) {
  return windows.map((win) => (win.id === id ? { ...win, isMinimized: true } : win));
}

export function toggleMaximizeWindow(windows, id) {
  return windows.map((win) => (win.id === id ? { ...win, isMaximized: !win.isMaximized } : win));
}

export function moveWindow(windows, id, x, y) {
  return windows.map((win) => (win.id === id ? { ...win, x, y } : win));
}

export function getNextWindowId(windows, direction = 1) {
  if (windows.length === 0) return null;
  const ordered = [...windows].sort((a, b) => a.zIndex - b.zIndex); // bottom -> top
  const index = ordered.findIndex((win) => win.id === getFocusedId(windows));

  if (index === -1) return ordered[ordered.length - 1].id;
  return direction === 1
    ? ordered[(index - 1 + ordered.length) % ordered.length].id
    : ordered[(index + 1) % ordered.length].id;
}
