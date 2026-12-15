import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CartPage from "../../pages/CartPage.jsx";
import { useCartStore } from "../../store/cartStore.js";
import { useActivityStore } from "../../store/activityStore.js";
import { renderWithProviders } from "../../test/renderWithProviders.jsx";

const A = { id: 1, title: "Apple", price: 10, thumbnail: "https://img.test/a.png" };
const B = { id: 2, title: "Banana", price: 2.5, thumbnail: "https://img.test/b.png" };

beforeEach(() => {
  useCartStore.setState({ items: [] });
  useActivityStore.getState().clearActivity();
});

describe("CartPage", () => {
  test("shows an empty message and no totals when the cart is empty", () => {
    renderWithProviders(<CartPage />);
    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Checkout" })).not.toBeInTheDocument();
  });

  test("lists items with the right line prices, item count and total", () => {
    useCartStore.setState({ items: [{ ...A, quantity: 2 }, { ...B, quantity: 4 }] });
    renderWithProviders(<CartPage />);

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("$20.00")).toBeInTheDocument(); // 2 x 10
    expect(screen.getByText(/Items:/).textContent).toMatch(/Items: 6/);
    expect(screen.getByText(/Total:/).textContent).toMatch(/\$30\.00/); // 20 + 10
  });

  test("+ and - change the quantity and the totals update; - on 1 removes the item", async () => {
    const user = userEvent.setup();
    useCartStore.setState({ items: [{ ...A, quantity: 1 }] });
    renderWithProviders(<CartPage />);

    await user.click(screen.getByRole("button", { name: "One more Apple" }));
    expect(screen.getByLabelText("Quantity 2")).toBeInTheDocument();
    expect(screen.getByText(/Total:/).textContent).toMatch(/\$20\.00/);

    await user.click(screen.getByRole("button", { name: "One less Apple" }));
    await user.click(screen.getByRole("button", { name: "One less Apple" }));
    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
  });

  test("Remove deletes only that item", async () => {
    const user = userEvent.setup();
    useCartStore.setState({ items: [{ ...A, quantity: 1 }, { ...B, quantity: 1 }] });
    renderWithProviders(<CartPage />);

    await user.click(screen.getByRole("button", { name: "Remove Apple" }));
    expect(screen.queryByText("Apple")).not.toBeInTheDocument();
    expect(screen.getByText("Banana")).toBeInTheDocument();
  });

  test("Empty cart clears everything", async () => {
    const user = userEvent.setup();
    useCartStore.setState({ items: [{ ...A, quantity: 3 }] });
    renderWithProviders(<CartPage />);
    await user.click(screen.getByRole("button", { name: "Empty cart" }));
    expect(useCartStore.getState().items).toEqual([]);
  });

  test("checkout asks for confirmation, then records the order and empties the cart", async () => {
    const user = userEvent.setup();
    useCartStore.setState({ items: [{ ...A, quantity: 2 }] });
    renderWithProviders(<CartPage />);

    await user.click(screen.getByRole("button", { name: "Checkout" }));
    const dialog = screen.getByRole("dialog", { name: "Confirm your order" });
    expect(within(dialog).getByText(/2 item\(s\)/)).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Place order" }));

    expect(useCartStore.getState().items).toEqual([]);
    expect(useActivityStore.getState()).toMatchObject({ ordersPlaced: 1, totalSpent: 20 });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getAllByText(/Order placed/).length).toBeGreaterThan(0);
  });

  test("'Keep shopping' closes the dialog and keeps the cart", async () => {
    const user = userEvent.setup();
    useCartStore.setState({ items: [{ ...A, quantity: 1 }] });
    renderWithProviders(<CartPage />);

    await user.click(screen.getByRole("button", { name: "Checkout" }));
    await user.click(screen.getByRole("button", { name: "Keep shopping" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useActivityStore.getState().ordersPlaced).toBe(0);
  });
});
