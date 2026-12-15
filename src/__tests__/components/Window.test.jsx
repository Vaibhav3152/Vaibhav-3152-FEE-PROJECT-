import { render, screen, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Window from "../../components/Window.jsx";

const baseWin = { id: "notes", title: "Notes", path: "", x: 100, y: 80, width: 400, height: 300, isMinimized: false, isMaximized: false, zIndex: 1 };

function setup(winChanges = {}, props = {}) {
  const handlers = { onClose: jest.fn(), onMinimize: jest.fn(), onMaximize: jest.fn(), onFocus: jest.fn(), onMove: jest.fn() };
  const win = { ...baseWin, ...winChanges };
  const utils = render(
    <Window win={win} isFocused {...handlers} {...props}>
      <input aria-label="inside" />
    </Window>
  );
  return { win, handlers, user: userEvent.setup(), ...utils };
}

describe("Window controls", () => {
  test("shows the title and the content", () => {
    setup();
    expect(screen.getByRole("region", { name: "Notes" })).toBeInTheDocument();
    expect(screen.getByLabelText("inside")).toBeInTheDocument();
  });

  test("minimize and maximize buttons call their handlers with the window id", async () => {
    const { handlers, user } = setup();
    await user.click(screen.getByRole("button", { name: "Minimize Notes" }));
    await user.click(screen.getByRole("button", { name: "Maximize Notes" }));
    expect(handlers.onMinimize).toHaveBeenCalledWith("notes");
    expect(handlers.onMaximize).toHaveBeenCalledWith("notes");
  });

  test("a maximized window offers Restore instead of Maximize", () => {
    setup({ isMaximized: true });
    expect(screen.getByRole("button", { name: "Restore Notes" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Maximize Notes" })).not.toBeInTheDocument();
  });

  test("double-clicking the title bar maximizes", async () => {
    const { handlers, user } = setup();
    await user.dblClick(screen.getByText("Notes"));
    expect(handlers.onMaximize).toHaveBeenCalledWith("notes");
  });

  test("close plays the closing animation, then calls onClose", () => {
    jest.useFakeTimers();
    const { handlers } = setup();

    fireEvent.click(screen.getByRole("button", { name: "Close Notes" }));
    expect(handlers.onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("region")).toHaveClass("window--closing");

    act(() => jest.advanceTimersByTime(200));
    expect(handlers.onClose).toHaveBeenCalledWith("notes");
    jest.useRealTimers();
  });

  test("close is immediate when the user prefers reduced motion", () => {
    const original = window.matchMedia;
    window.matchMedia = (query) => ({ matches: query.includes("reduced-motion"), addEventListener() {}, removeEventListener() {} });

    const { handlers } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Close Notes" }));
    expect(handlers.onClose).toHaveBeenCalledWith("notes");

    window.matchMedia = original;
  });

  test("a minimized window is only hidden, so the app inside keeps its state", () => {
    setup({ isMinimized: true });
    const region = screen.getByRole("region", { hidden: true });
    expect(region).toHaveAttribute("hidden");
    expect(screen.getByLabelText("inside", { selector: "input" })).toBeInTheDocument();
  });

  test("clicking anywhere in the window focuses it", async () => {
    const { handlers, user } = setup();
    await user.click(screen.getByLabelText("inside"));
    expect(handlers.onFocus).toHaveBeenCalledWith("notes");
  });

  test("the focused window gets keyboard focus, and a window with a text box inside keeps that focus", () => {
    const { rerender, handlers } = setup();
    expect(screen.getByRole("region")).toHaveFocus();

    screen.getByLabelText("inside").focus();
    rerender(
      <Window win={baseWin} isFocused={false} {...handlers}>
        <input aria-label="inside" />
      </Window>
    );
    rerender(
      <Window win={baseWin} isFocused {...handlers}>
        <input aria-label="inside" />
      </Window>
    );
    expect(screen.getByLabelText("inside")).toHaveFocus();
  });
});

describe("Window dragging", () => {
  test("dragging the title bar moves the window by the mouse distance", () => {
    const { handlers } = setup();
    const titlebar = screen.getByText("Notes").closest(".window__titlebar");

    fireEvent.mouseDown(titlebar, { button: 0, clientX: 200, clientY: 100 });
    fireEvent.mouseMove(document, { clientX: 250, clientY: 140 });

    expect(handlers.onMove).toHaveBeenLastCalledWith("notes", 150, 120);

    fireEvent.mouseUp(document);
    handlers.onMove.mockClear();
    fireEvent.mouseMove(document, { clientX: 400, clientY: 400 });
    expect(handlers.onMove).not.toHaveBeenCalled(); // listeners were removed
  });

  test("a window cannot be dragged above the top of the screen or completely off screen", () => {
    window.innerWidth = 1000;
    window.innerHeight = 700;
    const { handlers } = setup();
    const titlebar = screen.getByText("Notes").closest(".window__titlebar");

    fireEvent.mouseDown(titlebar, { button: 0, clientX: 200, clientY: 100 });
    fireEvent.mouseMove(document, { clientX: 5000, clientY: -500 });

    const [, x, y] = handlers.onMove.mock.calls.at(-1);
    expect(y).toBe(0);
    expect(x).toBeLessThanOrEqual(1000 - 80);
  });

  test("a maximized window cannot be dragged", () => {
    const { handlers } = setup({ isMaximized: true });
    const titlebar = screen.getByText("Notes").closest(".window__titlebar");
    fireEvent.mouseDown(titlebar, { button: 0, clientX: 10, clientY: 10 });
    fireEvent.mouseMove(document, { clientX: 99, clientY: 99 });
    expect(handlers.onMove).not.toHaveBeenCalled();
  });

  test("pressing a title bar BUTTON does not start a drag", () => {
    const { handlers } = setup();
    fireEvent.mouseDown(screen.getByRole("button", { name: "Minimize Notes" }), { button: 0, clientX: 10, clientY: 10 });
    fireEvent.mouseMove(document, { clientX: 99, clientY: 99 });
    expect(handlers.onMove).not.toHaveBeenCalled();
  });

  test("closing while dragging removes the listeners", () => {
    const remove = jest.spyOn(document, "removeEventListener");
    const { unmount } = setup();
    fireEvent.mouseDown(screen.getByText("Notes").closest(".window__titlebar"), { button: 0, clientX: 1, clientY: 1 });
    unmount();
    expect(remove).toHaveBeenCalledWith("mousemove", expect.any(Function));
    expect(remove).toHaveBeenCalledWith("mouseup", expect.any(Function));
    remove.mockRestore();
  });
});

describe("Window keyboard control", () => {
  test("with the window focused, arrow keys move it (Shift = bigger step)", async () => {
    const { handlers, user } = setup();
    screen.getByRole("region").focus();

    await user.keyboard("{ArrowRight}");
    expect(handlers.onMove).toHaveBeenLastCalledWith("notes", 120, 80);
    await user.keyboard("{Shift>}{ArrowDown}{/Shift}");
    expect(handlers.onMove).toHaveBeenLastCalledWith("notes", 100, 140);
  });

  test("arrow keys inside a text box are NOT hijacked", async () => {
    const { handlers, user } = setup();
    screen.getByLabelText("inside").focus();
    await user.keyboard("{ArrowLeft}{ArrowRight}");
    expect(handlers.onMove).not.toHaveBeenCalled();
  });
});
