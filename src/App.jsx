import { useEffect, useRef, useState } from "react";
import { useTheme } from "./context/ThemeContext.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import { useToast } from "./context/ToastContext.jsx";
import { useActivityStore } from "./store/activityStore.js";
import { useWindowManager } from "./hooks/useWindowManager.js";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts.js";
import { useWindowAnnouncements } from "./hooks/useWindowAnnouncements.js";
import { appList, findApp } from "./config/apps.js";
import Desktop from "./components/Desktop.jsx";
import Taskbar from "./components/Taskbar.jsx";
import StartMenu from "./components/StartMenu.jsx";
import AppWindow from "./components/AppWindow.jsx";
import OfflineBanner from "./components/ui/OfflineBanner.jsx";

export default function App() {
  const { wallpaper } = useTheme();
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const recentIds = useActivityStore((state) => state.recent);

  const { windows, focusedId, openApp, openAppByName, closeWindow, minimizeWindow, maximizeWindow, focusWindow, moveWindow, toggleFromTaskbar, switchWindow } =
    useWindowManager(appList);

  const [isStartOpen, setIsStartOpen] = useState(false);
  const startButtonRef = useRef(null);
  const announcement = useWindowAnnouncements(windows, focusedId);

  const closeStart = () => setIsStartOpen(false);
  const toggleStart = () => setIsStartOpen((open) => !open);

  useKeyboardShortcuts({ onToggleStart: toggleStart, onEscape: closeStart, onSwitchWindow: switchWindow });

  useEffect(() => {
    function onRejection(event) {
      console.error("[Nebula OS] unhandled promise rejection", event.reason);
      showToast("Something went wrong. Please try again.", "error");
    }
    window.addEventListener("unhandledrejection", onRejection);
    return () => window.removeEventListener("unhandledrejection", onRejection);
  }, [showToast]);

  return (
    <div className="desktop" style={{ background: wallpaper }}>
      <OfflineBanner />

      <main className="desktop__main" aria-label="Desktop">
        <Desktop appList={appList} onOpenApp={openApp} />

        {windows.map((win) => (
          <AppWindow
            key={win.id}
            win={win}
            app={findApp(win.id)}
            isFocused={win.id === focusedId}
            openAppByName={openAppByName}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onMaximize={maximizeWindow}
            onFocus={focusWindow}
            onMove={moveWindow}
          />
        ))}
      </main>

      {isStartOpen && (
        <StartMenu
          apps={appList}
          recentIds={recentIds}
          user={user}
          onOpenApp={openApp}
          onLogout={logout}
          onClose={closeStart}
          startButtonRef={startButtonRef}
        />
      )}

      <Taskbar
        windows={windows}
        focusedId={focusedId}
        onToggleWindow={toggleFromTaskbar}
        isStartOpen={isStartOpen}
        onToggleStart={toggleStart}
        onOpenApp={openApp}
        startButtonRef={startButtonRef}
      />

      {/* invisible, read out by screen readers when windows open / close */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </div>
  );
}
