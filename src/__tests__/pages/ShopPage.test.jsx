import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ShopPage from "../../pages/ShopPage.jsx";
import { useProductStore } from "../../store/productStore.js";
import { useCartStore } from "../../store/cartStore.js";
import { renderWithProviders } from "../../test/renderWithProviders.jsx";

const makeProducts = (n, start = 1) =>
  Array.from({ length: n }, (_, i) => ({
    id: start + i, title: "Product " + (start + i), price: 10 * (start + i), category: "beauty",
    thumbnail: "https://img.test/" + (start + i) + ".png", description: "Desc " + (start + i), rating: 4.5, stock: 7,
  }));

const reply = (body, ok = true, status = 200) => Promise.resolve({ ok, status, json: () => Promise.resolve(body) });

// a tiny fake API that understands the three kinds of address the store uses
function installApi({ total = 20 } = {}) {
  global.fetch = jest.fn((url) => {
    if (url.includes("category-list")) return reply(["beauty", "laptops"]);
    if (url.includes("/products/search")) return reply({ products: makeProducts(1, 99), total: 1 });
    const skip = Number(/skip=(\d+)/.exec(url)[1]);
    return reply({ products: makeProducts(8, skip + 1), total });
  });
}

const urls = () => global.fetch.mock.calls.map((c) => c[0]);

beforeEach(() => {
  useCartStore.setState({ items: [] });
  useProductStore.setState({ products: [], totalProducts: 0, categories: [], loading: true, error: "" });
});

describe("ShopPage: loading, error and empty states", () => {
  test("shows a loading skeleton first, then the products", async () => {
    installApi();
    renderWithProviders(<ShopPage />);
    expect(screen.getByText("Loading products...")).toBeInTheDocument();
    expect(await screen.findByText("Product 1")).toBeInTheDocument();
    expect(screen.queryByText("Loading products...")).not.toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(8);
  });

  test("shows a friendly error with a Retry button that loads the products", async () => {
    const user = userEvent.setup();
    global.fetch = jest.fn(() => reply({}, false, 404));
    renderWithProviders(<ShopPage />);

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();

    installApi();
    await user.click(screen.getByRole("button", { name: /retry|try again/i }));
    expect(await screen.findByText("Product 1")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  test("shows an empty state when the API returns no products", async () => {
    global.fetch = jest.fn((url) => (url.includes("category-list") ? reply([]) : reply({ products: [], total: 0 })));
    renderWithProviders(<ShopPage />);
    expect(await screen.findByText("No products found.")).toBeInTheDocument();
  });
});

describe("ShopPage: cart", () => {
  test("Add to cart puts the product in the cart store, shows a toast and updates the counter", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<ShopPage />);
    await screen.findByText("Product 1");

    await user.click(screen.getByRole("button", { name: "Add Product 2 to cart" }));
    await user.click(screen.getByRole("button", { name: "Add Product 2 to cart" }));

    expect(useCartStore.getState().items).toEqual([expect.objectContaining({ id: 2, quantity: 2 })]);
    expect(screen.getByRole("link", { name: /Cart \(2\)/ })).toHaveAttribute("href", "/shop/cart");
    expect(screen.getAllByText("Product 2 added to cart").length).toBeGreaterThan(0);
  });

  test("Quick view opens a modal with the details and can add to the cart", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<ShopPage />);
    await screen.findByText("Product 1");

    await user.click(screen.getByRole("button", { name: "Quick view Product 3" }));
    const dialog = screen.getByRole("dialog", { name: "Product 3" });
    expect(within(dialog).getByText("Desc 3")).toBeInTheDocument();
    expect(within(dialog).getByText(/7 in stock/)).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Add to cart" }));
    expect(useCartStore.getState().items[0]).toMatchObject({ id: 3, quantity: 1 });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("ShopPage: pagination, filter, sort and search", () => {
  test("pagination: shows pages and asks the API for the next page", async () => {
    installApi({ total: 20 }); // 20 products / 8 per page = 3 pages
    const user = userEvent.setup();
    renderWithProviders(<ShopPage />);
    await screen.findByText("Product 1");

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(await screen.findByText("Product 9")).toBeInTheDocument();
    expect(urls().at(-1)).toContain("skip=8");

    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(await screen.findByText("Product 1")).toBeInTheDocument();
  });

  test("pagination is hidden when everything fits on one page", async () => {
    installApi({ total: 5 });
    renderWithProviders(<ShopPage />);
    await screen.findByText("Product 1");
    expect(screen.queryByRole("navigation", { name: "Pagination" })).not.toBeInTheDocument();
  });

  test("choosing a category loads that category and returns to page 1", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<ShopPage />);
    await screen.findByText("Product 1");

    await user.click(screen.getByRole("button", { name: "Next" }));
    await screen.findByText("Product 9");

    await user.selectOptions(screen.getByLabelText("Category"), "laptops");
    await waitFor(() => expect(urls().at(-1)).toContain("/products/category/laptops?limit=8&skip=0"));
  });

  test("the sort dropdown sends sortBy and order to the API", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<ShopPage />);
    await screen.findByText("Product 1");

    await user.click(screen.getByRole("button", { name: /Sort: Default order/ }));
    await user.click(screen.getByRole("menuitem", { name: "Price: high to low" }));

    await waitFor(() => expect(urls().at(-1)).toContain("sortBy=price&order=desc"));
    expect(screen.getByRole("button", { name: /Sort: Price: high to low/ })).toBeInTheDocument();
  });

  test("search is debounced: one request after the user stops typing, and the category is paused", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<ShopPage />);
    await screen.findByText("Product 1");
    const before = global.fetch.mock.calls.length;

    await user.type(screen.getByLabelText("Search products"), "phone");
    expect(global.fetch.mock.calls.length).toBe(before); // nothing yet: still inside the 500 ms wait

    await waitFor(() => expect(urls().at(-1)).toContain("/products/search?q=phone"), { timeout: 2000 });
    expect(urls().filter((u) => u.includes("/search")).length).toBe(1);
    expect(await screen.findByText("Product 99")).toBeInTheDocument();
    expect(screen.getByLabelText("Category")).toBeDisabled();
    expect(screen.getByText(/Category filter is paused/)).toBeInTheDocument();
  });
});
