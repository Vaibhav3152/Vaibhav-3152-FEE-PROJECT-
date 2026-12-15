import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DashboardPage from "../../pages/DashboardPage.jsx";
import { useCartStore } from "../../store/cartStore.js";
import { useWatchlistStore } from "../../store/watchlistStore.js";
import { useActivityStore } from "../../store/activityStore.js";
import { renderWithProviders } from "../../test/renderWithProviders.jsx";

const ada = { fullName: "Ada Lovelace", email: "ada@example.com", role: "developer", age: 30 };

function renderDashboard() {
  window.localStorage.setItem("nebula-user", JSON.stringify(ada));
  window.global_fetch = global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ products: [] }) }));
  return renderWithProviders(<DashboardPage />);
}

beforeEach(() => {
  useCartStore.setState({ items: [] });
  useWatchlistStore.setState({ movies: [] });
  useActivityStore.getState().clearActivity();
});

describe("DashboardPage", () => {
  test("greets the user by first name and has three tabs", () => {
    renderDashboard();
    expect(screen.getByRole("heading", { name: "Hello, Ada" })).toBeInTheDocument();
    expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual(["Overview", "Products (CRUD)", "Profile"]);
  });

  test("with no data, every section shows an empty state instead of fake numbers", () => {
    renderDashboard();
    expect(screen.getByText("Nothing opened yet")).toBeInTheDocument();
    expect(screen.getByText("Watchlist is empty")).toBeInTheDocument();
    expect(screen.getByText("No activity yet.")).toBeInTheDocument();
    expect(screen.getByText("Open some apps and their usage appears here.")).toBeInTheDocument();
  });

  test("shows REAL numbers from the stores: usage, cart, orders, watchlist, activity", () => {
    const { recordLaunch, recordOrder, logActivity } = useActivityStore.getState();
    recordLaunch("shop"); recordLaunch("shop"); recordLaunch("notes");
    recordOrder(42.5);
    logActivity("Opened Shop", "app");
    useCartStore.setState({ items: [{ id: 1, title: "A", price: 5, quantity: 3 }] });
    useWatchlistStore.setState({ movies: [{ imdbID: "tt1", Title: "Alien", Year: "1979" }, { imdbID: "tt2", Title: "Heat", Year: "1995" }] });

    renderDashboard();

    const card = (label) => screen.getByText(label).closest(".stat-card");
    expect(within(card("Apps opened")).getByText("3")).toBeInTheDocument();
    expect(within(card("Apps opened")).getByText("Most used: Shop")).toBeInTheDocument();
    expect(within(card("Items in cart")).getByText("3")).toBeInTheDocument();
    expect(within(card("Items in cart")).getByText("$15.00 in the cart")).toBeInTheDocument();
    expect(within(card("Orders placed")).getByText("1")).toBeInTheDocument();
    expect(within(card("Orders placed")).getByText("$42.50 spent (demo)")).toBeInTheDocument();
    expect(within(card("Saved movies")).getByText("2")).toBeInTheDocument();
    expect(within(card("Saved movies")).getByText("Newest: Heat")).toBeInTheDocument();

    expect(screen.getByText("1990s")).toBeInTheDocument();
    expect(screen.getByText("1970s")).toBeInTheDocument();
    expect(screen.getByText("Opened Shop")).toBeInTheDocument();
  });

  test("the Profile tab shows the account details and the demo warning", async () => {
    const user = userEvent.setup();
    renderDashboard();
    await user.click(screen.getByRole("tab", { name: "Profile" }));
    expect(screen.getByText("ada@example.com")).toBeInTheDocument();
    expect(screen.getByText("developer")).toBeInTheDocument();
    expect(screen.getByRole("note")).toBeInTheDocument();
  });

  test("the Products tab loads the CRUD table", async () => {
    const user = userEvent.setup();
    renderDashboard();
    await user.click(screen.getByRole("tab", { name: "Products (CRUD)" }));
    expect(await screen.findByText("No products to show.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "+ Add product" })).toBeInTheDocument();
  });
});
