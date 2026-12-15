import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  openWindow,
  focusWindow as focusInList,
  closeWindow as closeInList,
  minimizeWindow as minimizeInList,
  toggleMaximizeWindow,
  moveWindow as moveInList,
  getFocusedId,
  getNextWindowId,
} from "../utils/windows.js";
import { useActivityStore } from "../store/activityStore.js";

export function ownsPath(app, pathname) {
  return Boolean(app.route) && (pathname === app.route || pathname.startsWith(app.route + "/"));
}

export function useWindowManager(appList) {
  const [windows, setWindows] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();
  const openedApps = useRef(new Set()); 

  function findApp(id) {
    return appList.find((app) => app.id === id);
  }

  function trackLaunch(app) {
    if (openedApps.current.has(app.id)) return;
    openedApps.current.add(app.id);
    const { recordLaunch, logActivity } = useActivityStore.getState();
    recordLaunch(app.id);
    logActivity("Opened " + app.name, "app");
  }

  useEffect(() => {
    const app = appList.find((item) => ownsPath(item, location.pathname));
    if (!app) return;
    trackLaunch(app);
    setWindows((current) => openWindow(current, app, location.pathname));
  }, [location.pathname]);

  function openApp(appId, path) {
    const app = findApp(appId);
    if (!app) return false;

    if (app.route) {
      const target = path || app.route;
      if (location.pathname === target) {
        setWindows((current) => openWindow(current, app, target));
      } else {
        navigate(target); 
      }
    } else {
      trackLaunch(app);
      setWindows((current) => openWindow(current, app, ""));
      if (location.pathname !== "/") navigate("/");
    }
    return true;
  }

  function focusWindow(id) {
    const win = windows.find((w) => w.id === id);
    if (!win) return;
    setWindows((current) => focusInList(current, id));
    const address = win.path || "/";
    if (address !== location.pathname) navigate(address);
  }

  function closeWindow(id) {
    const app = findApp(id);
    openedApps.current.delete(id);
    setWindows((current) => closeInList(current, id));
    if (app && ownsPath(app, location.pathname)) navigate("/");
  }

  function minimizeWindow(id) {
    setWindows((current) => minimizeInList(current, id));
  }

  function maximizeWindow(id) {
    setWindows((current) => toggleMaximizeWindow(current, id));
  }

  function moveWindow(id, x, y) {
    setWindows((current) => moveInList(current, id, x, y));
  }

  function toggleFromTaskbar(id) {
    const win = windows.find((w) => w.id === id);
    if (!win) return;
    if (win.isMinimized || getFocusedId(windows) !== id) focusWindow(id);
    else minimizeWindow(id);
  }

  function switchWindow(direction = 1) {
    const nextId = getNextWindowId(windows, direction);
    if (nextId) focusWindow(nextId);
  }

  function openAppByName(typedName) {
    const match = appList.find((app) => app.name.toLowerCase() === typedName.trim().toLowerCase());
    return match ? openApp(match.id) : false;
  }

  return {
    windows,
    focusedId: getFocusedId(windows),
    openApp,
    openAppByName,
    focusWindow,
    closeWindow,
    minimizeWindow,
    maximizeWindow,
    moveWindow,
    toggleFromTaskbar,
    switchWindow,
  };
}
