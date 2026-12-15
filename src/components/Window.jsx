import { useEffect, useRef, useState } from "react";
import AppIcon from "./AppIcon.jsx";

const CLOSE_ANIMATION_MS = 160;
const KEY_STEP = 20;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function Window({ win, isFocused, onClose, onMinimize, onMaximize, onFocus, onMove, children }) {
  const rootRef = useRef(null);
  const stopDragRef = useRef(null);
  const [isClosing, setIsClosing] = useState(false);

  function startDrag(e) {
    if (e.button !== 0 || e.target.closest("button")) return; // left button on the bar, not its buttons
    onFocus(win.id);
    if (win.isMaximized) return;

    const startMouseX = e.clientX;
    const startMouseY = e.clientY;
    const startWinX = win.x;
    const startWinY = win.y;

    function onMouseMove(moveEvent) {
      const deltaX = moveEvent.clientX - startMouseX;
      const deltaY = moveEvent.clientY - startMouseY;

      const maxX = window.innerWidth - 80;
      const minX = 80 - win.width;
      const maxY = window.innerHeight - 90;

      onMove(win.id, Math.min(maxX, Math.max(minX, startWinX + deltaX)), Math.min(maxY, Math.max(0, startWinY + deltaY)));
    }

    function onMouseUp() {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      stopDragRef.current = null;
    }

    stopDragRef.current = onMouseUp;
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  }

  useEffect(() => () => stopDragRef.current?.(), []);

  useEffect(() => {
    const root = rootRef.current;
    if (isFocused && !win.isMinimized && root && !root.contains(document.activeElement)) {
      root.focus({ preventScroll: true });
    }
  }, [isFocused, win.isMinimized]);

  function requestClose() {
    if (prefersReducedMotion()) onClose(win.id);
    else setIsClosing(true);
  }

  useEffect(() => {
    if (!isClosing) return;
    const timerId = setTimeout(() => onClose(win.id), CLOSE_ANIMATION_MS);
    return () => clearTimeout(timerId);
  }, [isClosing, onClose, win.id]);

  function handleKeyDown(e) {
    if (e.target !== e.currentTarget || win.isMaximized) return;
    const step = e.shiftKey ? KEY_STEP * 3 : KEY_STEP;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const move = moves[e.key];
    if (move) {
      e.preventDefault();
      onMove(win.id, Math.max(0, win.x + move[0]), Math.max(0, win.y + move[1]));
    }
  }

  const windowStyle = win.isMaximized
    ? { zIndex: win.zIndex }
    : { top: win.y, left: win.x, width: win.width, height: win.height, zIndex: win.zIndex };

  const className =
    "window" +
    (win.isMaximized ? " window--maximized" : "") +
    (isFocused ? " window--focused" : "") +
    (isClosing ? " window--closing" : "");

  const titleId = "window-title-" + win.id;

  return (
    <section
      ref={rootRef}
      className={className}
      style={windowStyle}
      hidden={win.isMinimized}
      tabIndex={-1}
      aria-labelledby={titleId}
      onMouseDown={() => onFocus(win.id)}
      onKeyDown={handleKeyDown}
    >
      <div className="window__titlebar" onMouseDown={startDrag} onDoubleClick={(e) => !e.target.closest("button") && onMaximize(win.id)}>
        <span className="window__title" id={titleId}>
          <AppIcon appId={win.id} size={16} />
          {win.title}
        </span>

        <div className="window__buttons">
          <button type="button" className="window__button" aria-label={"Minimize " + win.title} title="Minimize" onClick={() => onMinimize(win.id)}>
            &#8211;
          </button>
          <button
            type="button"
            className="window__button"
            aria-label={(win.isMaximized ? "Restore " : "Maximize ") + win.title}
            title={win.isMaximized ? "Restore" : "Maximize"}
            onClick={() => onMaximize(win.id)}
          >
            {win.isMaximized ? "❐" : "☐"}
          </button>
          <button
            type="button"
            className="window__button window__button--close"
            aria-label={"Close " + win.title}
            title="Close"
            onClick={requestClose}
          >
            &#10005;
          </button>
        </div>
      </div>

      <div className="window__body">{children}</div>
    </section>
  );
}
