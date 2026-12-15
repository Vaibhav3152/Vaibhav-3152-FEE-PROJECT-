import { render, fireEvent } from "@testing-library/react";
import { useKeyboardShortcuts, isTypingTarget } from "../../hooks/useKeyboardShortcuts.js";

function Harness(props) {
  useKeyboardShortcuts(props);
  return (
    <div>
      <input aria-label="text box" />
      <button type="button">plain button</button>
    </div>
  );
}

function setup() {
  const handlers = { onToggleStart: jest.fn(), onEscape: jest.fn(), onSwitchWindow: jest.fn() };
  const utils = render(<Harness {...handlers} />);
  return { handlers, ...utils };
}

describe("useKeyboardShortcuts", () => {
  test("Ctrl+Space toggles the start menu", () => {
    const { handlers } = setup();
    fireEvent.keyDown(document, { key: " ", code: "Space", ctrlKey: true });
    expect(handlers.onToggleStart).toHaveBeenCalledTimes(1);
  });

  test("Escape calls onEscape", () => {
    const { handlers } = setup();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(handlers.onEscape).toHaveBeenCalled();
  });

  test("Alt+Tab switches forward, Alt+Shift+Tab backward, and Alt+` also works", () => {
    const { handlers } = setup();
    fireEvent.keyDown(document, { key: "Tab", altKey: true });
    expect(handlers.onSwitchWindow).toHaveBeenLastCalledWith(1);
    fireEvent.keyDown(document, { key: "Tab", altKey: true, shiftKey: true });
    expect(handlers.onSwitchWindow).toHaveBeenLastCalledWith(-1);
    fireEvent.keyDown(document, { key: "`", code: "Backquote", altKey: true });
    expect(handlers.onSwitchWindow).toHaveBeenLastCalledWith(1);
  });

  test("normal typing never triggers a shortcut (no plain-letter shortcuts)", () => {
    const { handlers, getByLabelText } = setup();
    const input = getByLabelText("text box");
    ["a", "s", " ", "Tab", "`", "Enter"].forEach((key) => fireEvent.keyDown(input, { key }));
    expect(handlers.onToggleStart).not.toHaveBeenCalled();
    expect(handlers.onSwitchWindow).not.toHaveBeenCalled();
  });

  test("Ctrl+S is NOT taken over globally (the Notes app handles it locally)", () => {
    const { handlers } = setup();
    const event = new KeyboardEvent("keydown", { key: "s", ctrlKey: true, bubbles: true, cancelable: true });
    document.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(handlers.onToggleStart).not.toHaveBeenCalled();
  });

  test("uses the newest callbacks after a re-render and removes its listener on unmount", () => {
    const first = jest.fn();
    const second = jest.fn();
    const { rerender, unmount } = render(<Harness onToggleStart={first} />);
    rerender(<Harness onToggleStart={second} />);

    fireEvent.keyDown(document, { key: " ", code: "Space", ctrlKey: true });
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);

    unmount();
    fireEvent.keyDown(document, { key: " ", code: "Space", ctrlKey: true });
    expect(second).toHaveBeenCalledTimes(1);
  });
});

describe("isTypingTarget", () => {
  test("is true for form controls and false for everything else", () => {
    ["input", "textarea", "select"].forEach((tag) => expect(isTypingTarget(document.createElement(tag))).toBe(true));
    expect(isTypingTarget(document.createElement("button"))).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
    const editable = document.createElement("div");
    Object.defineProperty(editable, "isContentEditable", { value: true });
    expect(isTypingTarget(editable)).toBe(true);
  });
});
