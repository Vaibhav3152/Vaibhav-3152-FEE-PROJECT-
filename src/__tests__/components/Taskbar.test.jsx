import { screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Taskbar from "../../components/Taskbar.jsx";
import { useCartStore } from "../../store/cartStore.js";
import { renderWithProviders } from "../../test/renderWithProviders.jsx";

const windows = [
  { id: "notes", title: "Notes", isMinimized: false },
  { id: "shop", title: "Shop", isMinimized: true },
];

function setup(props = {}) {
  const handlers = { onToggleWindow: jest.fn(), onToggleStart: jest.fn(), onOpenApp: jest.fn() };
  renderWithProviders(<Taskbar windows={windows} focusedId="notes" isStartOpen={false} startButtonRef={{ current: null }} {...handlers} {...props} />);
  return { handlers, user: userEvent.setup() };
}

beforeEach(() => useCartStore.setState({ items: [] }));

describe("Taskbar", () => {
  test("shows one button per open window with its state", () => {
    setup();
    expect(screen.getByRole("button", { name: "Notes (focused)" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Shop (minimized)" })).toHaveAttribute("aria-pressed", "false");
  });

  test("clicking a window button asks the manager to toggle that window", async () => {
    const { handlers, user } = setup();
    await user.click(screen.getByRole("button", { name: "Shop (minimized)" }));
    expect(handlers.onToggleWindow).toHaveBeenCalledWith("shop");
  });

  test("the Start button toggles the start menu and reports its state", async () => {
    const { handlers, user } = setup({ isStartOpen: true });
    const start = screen.getByRole("button", { name: /Nebula OS/ });
    expect(start).toHaveAttribute("aria-expanded", "true");
    await user.click(start);
    expect(handlers.onToggleStart).toHaveBeenCalled();
  });

  test("has a LIVE clock that updates every second", () => {
    jest.useFakeTimers({ now: new Date(2026, 5, 1, 10, 0, 0) });
    setup();
    expect(screen.getByText(/10:00/)).toBeInTheDocument();

    act(() => jest.advanceTimersByTime(60_000));
    expect(screen.getByText(/10:01/)).toBeInTheDocument();
    jest.useRealTimers();
  });

  test("shows the online status and switches to Offline", () => {
    setup();
    expect(screen.getByText("Online")).toBeInTheDocument();
    act(() => window.dispatchEvent(new Event("offline")));
    expect(screen.getByText("Offline")).toBeInTheDocument();
    expect(screen.queryByText("Online")).not.toBeInTheDocument();
    act(() => window.dispatchEvent(new Event("online")));
  });

  test("the cart button shows how many items are in the cart and opens the cart", async () => {
    useCartStore.setState({ items: [{ id: 1, title: "A", price: 1, quantity: 3 }] });
    const { handlers, user } = setup();

    const cart = screen.getByRole("button", { name: "Shopping cart, 3 items" });
    expect(cart).toHaveTextContent("3");
    await user.click(cart);
    expect(handlers.onOpenApp).toHaveBeenCalledWith("shop", "/shop/cart");
  });

  test("the theme button switches between dark and light and updates the page", async () => {
    const { user } = setup();
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");

    await user.click(screen.getByRole("button", { name: "Switch to light theme" }));
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(screen.getByRole("button", { name: "Switch to dark theme" })).toBeInTheDocument();
  });
});
