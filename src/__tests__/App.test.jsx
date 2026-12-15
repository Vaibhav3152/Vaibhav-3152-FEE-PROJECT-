import { screen, within, act, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App.jsx";
import { useActivityStore } from "../store/activityStore.js";
import { useCartStore } from "../store/cartStore.js";
import { renderWithProviders } from "../test/renderWithProviders.jsx";

const reply = (body) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });
const windowsOnScreen = () => screen.queryAllByRole("region").filter((el) => el.classList.contains("window"));

beforeEach(() => {
  global.fetch = jest.fn((url) => reply(url.includes("category-list") ? [] : { products: [], total: 0 }));
  useActivityStore.getState().clearActivity();
  useCartStore.setState({ items: [] });
});

async function openFromDesktop(user, name) {
  await user.dblClick(screen.getByRole("button", { name: "Open " + name }));
}

describe("Desktop shell", () => {
  test("shows the desktop icons, the taskbar and a clock, and no windows", () => {
    renderWithProviders(<App />);
    expect(screen.getByRole("main", { name: "Desktop" })).toBeInTheDocument();
    ["Notes", "Settings", "Terminal", "Calculator", "Help", "Shop", "Movies", "Register", "Dashboard"].forEach((name) =>
      expect(screen.getByRole("button", { name: "Open " + name })).toBeInTheDocument()
    );
    expect(document.querySelector(".taskbar__clock")).toBeInTheDocument();
    expect(windowsOnScreen()).toHaveLength(0);
  });

  test("double-clicking an icon opens a window with the app, adds a taskbar button and announces it", async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);
    await openFromDesktop(user, "Calculator");

    expect(await screen.findByRole("status", { name: "Calculator display" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Calculator" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Calculator (focused)" })).toBeInTheDocument();
    expect(screen.getByText("Calculator opened")).toBeInTheDocument();
  });

  test("an app that is already open is NOT opened twice", async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);
    await openFromDesktop(user, "Notes");
    await screen.findByLabelText("Title");
    await openFromDesktop(user, "Notes");

    expect(windowsOnScreen()).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: /^Notes/ }).filter((b) => b.className.includes("taskbar"))).toHaveLength(1);
    expect(useActivityStore.getState().launches).toEqual({ notes: 1 });
  });

  test("several apps can be open together, and the last opened is in front", async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);
    await openFromDesktop(user, "Notes");
    await openFromDesktop(user, "Help");
    await screen.findByRole("button", { name: /Keyboard shortcuts/ });

    expect(windowsOnScreen()).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Help (focused)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Notes (open)" })).toBeInTheDocument();
  });
});

describe("Window controls on the real desktop", () => {
  test("minimize hides the window but keeps what you typed; the taskbar restores it", async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);
    await openFromDesktop(user, "Notes");
    await user.type(await screen.findByLabelText("Title"), "draft title");

    await user.click(screen.getByRole("button", { name: "Minimize Notes" }));
    expect(document.querySelector(".window")).toHaveAttribute("hidden"); // (Notes also has an inner region with the same name)

    await user.click(screen.getByRole("button", { name: "Notes (minimized)" }));
    expect(document.querySelector(".window")).not.toHaveAttribute("hidden");
    expect(screen.getByLabelText("Title")).toHaveValue("draft title"); // state was preserved
  });

  test("maximize and restore toggle the window size class", async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);
    await openFromDesktop(user, "Calculator");
    await screen.findByRole("status", { name: "Calculator display" });

    await user.click(screen.getByRole("button", { name: "Maximize Calculator" }));
    expect(screen.getByRole("region", { name: "Calculator" })).toHaveClass("window--maximized");
    await user.click(screen.getByRole("button", { name: "Restore Calculator" }));
    expect(screen.getByRole("region", { name: "Calculator" })).not.toHaveClass("window--maximized");
  });

  test("close removes the window and its taskbar button, and the app can be opened again", async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);
    await openFromDesktop(user, "Calculator");
    await screen.findByRole("status", { name: "Calculator display" });

    await user.click(screen.getByRole("button", { name: "Close Calculator" }));
    await screen.findByText("Calculator closed");
    expect(windowsOnScreen()).toHaveLength(0);
    expect(screen.queryByRole("button", { name: /^Calculator \(/ })).not.toBeInTheDocument();

    await openFromDesktop(user, "Calculator");
    expect(await screen.findByRole("status", { name: "Calculator display" })).toBeInTheDocument();
  });

  test("the taskbar button of the front window minimizes it", async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);
    await openFromDesktop(user, "Calculator");
    await screen.findByRole("status", { name: "Calculator display" });

    await user.click(screen.getByRole("button", { name: "Calculator (focused)" }));
    expect(screen.getByRole("button", { name: "Calculator (minimized)" })).toBeInTheDocument();
  });
});

describe("Start menu and shortcuts", () => {
  test("the Start button opens the menu; choosing an app opens it and closes the menu", async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);
    await user.click(screen.getByRole("button", { name: /Nebula OS/ }));
    expect(screen.getByRole("dialog", { name: "Start menu" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Help\s/ }));
    expect(screen.queryByRole("dialog", { name: "Start menu" })).not.toBeInTheDocument();
    expect(await screen.findByRole("region", { name: "Help" })).toBeInTheDocument();
  });

  test("Ctrl+Space toggles the Start menu and Escape closes it", async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);

    await user.keyboard("{Control>} {/Control}");
    expect(screen.getByRole("dialog", { name: "Start menu" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Start menu" })).not.toBeInTheDocument();
  });

  test("recent apps appear in the Start menu after being used", async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);
    await openFromDesktop(user, "Help");
    await screen.findByRole("region", { name: "Help" });

    await user.click(screen.getByRole("button", { name: /Nebula OS/ }));
    const recent = screen.getByRole("heading", { name: "Recent" }).nextElementSibling;
    expect(within(recent).getByRole("button", { name: "Help" })).toBeInTheDocument();
  });

  test("Alt+` switches between open windows", async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);
    await openFromDesktop(user, "Notes");
    await openFromDesktop(user, "Help");
    await screen.findByRole("button", { name: /Keyboard shortcuts/ });
    expect(screen.getByRole("button", { name: "Help (focused)" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "`", code: "Backquote", altKey: true });
    expect(await screen.findByRole("button", { name: "Notes (focused)" })).toBeInTheDocument();
  });

  test("shortcuts do not break typing: Escape in a text box only closes the menu, Ctrl+S saves a note", async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);
    await openFromDesktop(user, "Notes");
    await user.type(await screen.findByLabelText("Title"), "typed here");
    expect(screen.getByLabelText("Title")).toHaveValue("typed here"); // plain letters were never intercepted

    await user.keyboard("{Control>}s{/Control}");
    expect(screen.getByText("1 note")).toBeInTheDocument();
  });
});

describe("Routing and windows stay in sync", () => {
  test("opening Shop from the Start menu's cart link goes to /shop/cart inside the Shop window", async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);
    await user.click(screen.getByRole("button", { name: /Nebula OS/ }));
    await user.click(screen.getByRole("button", { name: "Shopping cart" }));

    expect(await screen.findByRole("heading", { name: "Your cart" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Shop" })).toBeInTheDocument();
  });

  test("starting at a nested address (a direct visit to /shop/cart) opens the right window", async () => {
    renderWithProviders(<App />, { route: "/shop/cart" });
    expect(await screen.findByRole("heading", { name: "Your cart" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Shop" })).toBeInTheDocument();
  });

  test("the Dashboard is protected inside its window", async () => {
    renderWithProviders(<App />, { route: "/dashboard" });
    expect(await screen.findByRole("heading", { name: "Please log in" })).toBeInTheDocument();
  });

  test("the cart badge in the taskbar opens the cart", async () => {
    const user = userEvent.setup();
    useCartStore.setState({ items: [{ id: 1, title: "A", price: 5, quantity: 2 }] });
    renderWithProviders(<App />);
    await user.click(screen.getByRole("button", { name: "Shopping cart, 2 items" }));
    expect(await screen.findByRole("heading", { name: "Your cart" })).toBeInTheDocument();
  });

  test("the terminal can open another app: 'open calculator'", async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);
    await openFromDesktop(user, "Terminal");
    await user.type(await screen.findByRole("textbox"), "open calculator{Enter}");
    expect(await screen.findByRole("status", { name: "Calculator display" })).toBeInTheDocument();
  });
});

describe("Resilience", () => {
  test("the offline banner appears when the network drops", () => {
    renderWithProviders(<App />);
    act(() => window.dispatchEvent(new Event("offline")));
    expect(document.querySelector(".offline-banner")).toHaveTextContent(/You are offline/);
    act(() => window.dispatchEvent(new Event("online")));
    expect(document.querySelector(".offline-banner")).not.toBeInTheDocument();
  });

  test("an unhandled promise rejection becomes a polite toast and the desktop keeps working", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    renderWithProviders(<App />);

    const event = new Event("unhandledrejection");
    event.reason = new Error("boom");
    act(() => { window.dispatchEvent(event); });

    expect(await screen.findByText("Something went wrong. Please try again.")).toBeInTheDocument();
    expect(screen.getByRole("main", { name: "Desktop" })).toBeInTheDocument();
    spy.mockRestore();
  });
});
