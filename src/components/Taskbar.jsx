import AppIcon from "./AppIcon.jsx";
import Clock from "./Clock.jsx";
import { useOnlineStatus } from "../hooks/useOnlineStatus.js";
import { useTheme } from "../context/ThemeContext.jsx";
import { useCartStore } from "../store/cartStore.js";
import { getTotalItems } from "../utils/cart.js";

function TaskbarButton({ win, isFocused, onClick }) {
  const state = win.isMinimized ? "minimized" : isFocused ? "focused" : "open";

  return (
    <button
      type="button"
      className={"taskbar__item" + (isFocused ? " taskbar__item--active" : "") + (win.isMinimized ? " taskbar__item--minimized" : "")}
      aria-pressed={isFocused}
      aria-label={win.title + " (" + state + ")"}
      onClick={() => onClick(win.id)}
    >
      <AppIcon appId={win.id} size={16} />
      <span className="taskbar__item-label">{win.title}</span>
    </button>
  );
}

function SystemTray({ onOpenApp }) {
  const isOnline = useOnlineStatus();
  const { resolvedTheme, setTheme } = useTheme();
  const cartCount = useCartStore((state) => getTotalItems(state.items));
  const nextTheme = resolvedTheme === "dark" ? "light" : "dark";

  return (
    <div className="taskbar__tray">
      <span className={"tray-status " + (isOnline ? "tray-status--online" : "tray-status--offline")} role="status">
        <span className="tray-status__dot" aria-hidden="true"></span>
        <span className="tray-status__label">{isOnline ? "Online" : "Offline"}</span>
      </span>

      <button
        type="button"
        className="tray-button"
        aria-label={"Shopping cart, " + cartCount + " items"}
        title="Open cart"
        onClick={() => onOpenApp("shop", "/shop/cart")}
      >
        <AppIcon appId="shop" size={16} />
        {cartCount > 0 && <span className="tray-badge">{cartCount}</span>}
      </button>

      <button
        type="button"
        className="tray-button"
        aria-label={"Switch to " + nextTheme + " theme"}
        title={"Switch to " + nextTheme + " theme"}
        onClick={() => setTheme(nextTheme)}
      >
        <span aria-hidden="true">{resolvedTheme === "dark" ? "☀" : "☾"}</span>
      </button>

      <Clock />
    </div>
  );
}

export default function Taskbar({ windows, focusedId, onToggleWindow, isStartOpen, onToggleStart, onOpenApp, startButtonRef }) {
  return (
    <nav className="taskbar" aria-label="Taskbar">
      <button
        type="button"
        ref={startButtonRef}
        className={"taskbar__start" + (isStartOpen ? " taskbar__start--open" : "")}
        aria-haspopup="dialog"
        aria-expanded={isStartOpen}
        aria-controls="start-menu"
        title="Start menu (Ctrl+Space)"
        onClick={onToggleStart}
      >
        <span className="taskbar__logo" aria-hidden="true"></span>
        <span className="taskbar__brand">Nebula OS</span>
      </button>

      <div className="taskbar__windows">
        {windows.map((win) => (
          <TaskbarButton key={win.id} win={win} isFocused={win.id === focusedId} onClick={onToggleWindow} />
        ))}
      </div>

      <SystemTray onOpenApp={onOpenApp} />
    </nav>
  );
}
