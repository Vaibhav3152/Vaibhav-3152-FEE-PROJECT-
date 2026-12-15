import { useEffect } from "react";

export function isTypingTarget(target) {
  if (!target || !target.tagName) return false;
  const tag = target.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable === true;
}

export function useKeyboardShortcuts({ onToggleStart, onEscape, onSwitchWindow }) {
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onEscape?.();
        return;
      }
      if (e.ctrlKey && !e.altKey && !e.metaKey && (e.code === "Space" || e.key === " ")) {
        e.preventDefault();
        onToggleStart?.();
        return;
      }
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === "Tab" || e.key === "`" || e.code === "Backquote")) {
        e.preventDefault();
        onSwitchWindow?.(e.shiftKey ? -1 : 1);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onToggleStart, onEscape, onSwitchWindow]);
}
