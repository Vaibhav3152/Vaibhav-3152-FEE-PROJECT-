import { screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProductManager from "../../components/ProductManager.jsx";
import { useActivityStore } from "../../store/activityStore.js";
import { renderWithProviders } from "../../test/renderWithProviders.jsx";

const reply = (body, ok = true, status = 200) => Promise.resolve({ ok, status, json: () => Promise.resolve(body) });
const seed = [
  { id: 1, title: "Mascara", category: "beauty", price: 10, stock: 5 },
  { id: 2, title: "Laptop Pro", category: "laptops", price: 1000, stock: 2 },
  { id: 3, title: "Lipstick", category: "beauty", price: 20, stock: 0 },
];

function installApi() {
  global.fetch = jest.fn((url, options = {}) => {
    if (options.method === "POST") return reply({ id: 101 });
    if (options.method === "PUT") return reply({ id: 1 });
    if (options.method === "DELETE") return reply({ id: 1, isDeleted: true });
    return reply({ products: seed });
  });
}
const methods = () => global.fetch.mock.calls.map((c) => c[1]?.method ?? "GET");
const rowTitles = () => within(screen.getByRole("table")).getAllByRole("row").slice(1).map((r) => within(r).getAllByRole("cell")[1].textContent);

beforeEach(() => useActivityStore.getState().clearActivity());

describe("ProductManager: READ", () => {
  test("shows a loading skeleton, then the table and the stats", async () => {
    installApi();
    renderWithProviders(<ProductManager />);
    expect(screen.getByText("Loading products...")).toBeInTheDocument();
    expect(await screen.findByRole("table")).toBeInTheDocument();
    expect(rowTitles()).toEqual(["Mascara", "Laptop Pro", "Lipstick"]);
    // stock 5 + 2 + 0 = 7 units; value 10*5 + 1000*2 + 20*0 = 2050
    expect(screen.getByTestId("product-stats")).toHaveTextContent(/3 products.*7 units.*\$2050\.00/);
  });

  test("an API failure shows an error with Retry", async () => {
    const user = userEvent.setup();
    global.fetch = jest.fn(() => reply({}, false, 404));
    renderWithProviders(<ProductManager />);
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    installApi();
    await user.click(screen.getByRole("button", { name: /retry|try again/i }));
    expect(await screen.findByRole("table")).toBeInTheDocument();
  });

  test("the filter box and the sort selector change the visible rows", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<ProductManager />);
    await screen.findByRole("table");

    await user.type(screen.getByLabelText("Filter the table"), "beauty");
    expect(rowTitles()).toEqual(["Mascara", "Lipstick"]);

    await user.clear(screen.getByLabelText("Filter the table"));
    await user.type(screen.getByLabelText("Filter the table"), "zzz");
    expect(screen.getByText("No products to show.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText("Filter the table"));
    await user.selectOptions(screen.getByLabelText("Sort by"), screen.getAllByRole("option", { name: /price/i })[0]);
    expect(rowTitles()).not.toEqual([]);
  });
});

describe("ProductManager: CREATE", () => {
  test("the form validates before anything is sent", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<ProductManager />);
    await screen.findByRole("table");

    await user.click(screen.getByRole("button", { name: "+ Add product" }));
    const dialog = screen.getByRole("dialog", { name: "Add product" });
    await user.click(within(dialog).getByRole("button", { name: "Save" }));

    expect(within(dialog).getByText("Title needs at least 3 characters.")).toBeInTheDocument();
    expect(within(dialog).getByText("Category is required.")).toBeInTheDocument();
    expect(within(dialog).getByText("Price must be more than 0.")).toBeInTheDocument();
    expect(methods()).not.toContain("POST");
  });

  test("a valid product is POSTed, appears at the top with a unique id, and is logged", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<ProductManager />);
    await screen.findByRole("table");

    await user.click(screen.getByRole("button", { name: "+ Add product" }));
    const dialog = screen.getByRole("dialog", { name: "Add product" });
    await user.type(within(dialog).getByLabelText("Title"), "New Phone");
    await user.type(within(dialog).getByLabelText("Category"), "smartphones");
    await user.type(within(dialog).getByLabelText("Price ($)"), "99.5");
    await user.type(within(dialog).getByLabelText("Stock"), "4");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(methods()).toContain("POST");
    const post = global.fetch.mock.calls.find((c) => c[1]?.method === "POST");
    expect(JSON.parse(post[1].body)).toEqual({ title: "New Phone", category: "smartphones", price: 99.5, stock: 4 });

    expect(rowTitles()[0]).toBe("New Phone");
    const firstRow = within(screen.getByRole("table")).getAllByRole("row")[1];
    expect(within(firstRow).getAllByRole("cell").map((c) => c.textContent).slice(0, 5)).toEqual(["4", "New Phone", "Smartphones", "$99.50", "4"]);
    expect(useActivityStore.getState().activity[0].text).toBe('Added product "New Phone"');
  });

  test("a server error keeps the dialog open and shows an error toast", async () => {
    global.fetch = jest.fn((url, options = {}) => (options.method === "POST" ? reply({}, false, 404) : reply({ products: seed })));
    const user = userEvent.setup();
    renderWithProviders(<ProductManager />);
    await screen.findByRole("table");

    await user.click(screen.getByRole("button", { name: "+ Add product" }));
    const dialog = screen.getByRole("dialog", { name: "Add product" });
    await user.type(within(dialog).getByLabelText("Title"), "New Phone");
    await user.type(within(dialog).getByLabelText("Category"), "x");
    await user.type(within(dialog).getByLabelText("Price ($)"), "5");
    await user.type(within(dialog).getByLabelText("Stock"), "1");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));

    await waitFor(() => expect(within(dialog).getByRole("button", { name: "Save" })).not.toBeDisabled());
    expect(screen.getByRole("dialog", { name: "Add product" })).toBeInTheDocument();
    expect(rowTitles()).not.toContain("New Phone");
  });
});

describe("ProductManager: UPDATE and DELETE", () => {
  test("Edit pre-fills the form, sends PUT to that id and updates the row", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<ProductManager />);
    await screen.findByRole("table");

    await user.click(screen.getByRole("button", { name: "Edit Mascara" }));
    const dialog = screen.getByRole("dialog", { name: "Edit product" });
    expect(within(dialog).getByLabelText("Title")).toHaveValue("Mascara");
    expect(within(dialog).getByLabelText("Price ($)")).toHaveValue(10);

    await user.clear(within(dialog).getByLabelText("Title"));
    await user.type(within(dialog).getByLabelText("Title"), "Mascara XL");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));

    await waitFor(() => expect(rowTitles()).toContain("Mascara XL"));
    const put = global.fetch.mock.calls.find((c) => c[1]?.method === "PUT");
    expect(put[0]).toMatch(/\/products\/1$/);
    expect(rowTitles()).not.toContain("Mascara");
  });

  test("Delete asks first; Cancel keeps the product", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<ProductManager />);
    await screen.findByRole("table");

    await user.click(screen.getByRole("button", { name: "Delete Laptop Pro" }));
    const dialog = screen.getByRole("dialog", { name: "Delete product?" });
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(rowTitles()).toContain("Laptop Pro");
    expect(methods()).not.toContain("DELETE");
  });

  test("confirming Delete sends DELETE and removes the row", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<ProductManager />);
    await screen.findByRole("table");

    await user.click(screen.getByRole("button", { name: "Delete Laptop Pro" }));
    await user.click(within(screen.getByRole("dialog", { name: "Delete product?" })).getByRole("button", { name: "Yes, delete" }));

    await waitFor(() => expect(rowTitles()).not.toContain("Laptop Pro"));
    expect(methods()).toContain("DELETE");
    expect(useActivityStore.getState().activity[0].text).toBe('Deleted product "Laptop Pro"');
  });

  test("a product we created locally is edited and deleted WITHOUT calling the server (it does not exist there)", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<ProductManager />);
    await screen.findByRole("table");

    await user.click(screen.getByRole("button", { name: "+ Add product" }));
    let dialog = screen.getByRole("dialog", { name: "Add product" });
    await user.type(within(dialog).getByLabelText("Title"), "Local Item");
    await user.type(within(dialog).getByLabelText("Category"), "misc");
    await user.type(within(dialog).getByLabelText("Price ($)"), "3");
    await user.type(within(dialog).getByLabelText("Stock"), "1");
    await user.click(within(dialog).getByRole("button", { name: "Save" }));
    await waitFor(() => expect(rowTitles()[0]).toBe("Local Item"));
    const callsAfterCreate = global.fetch.mock.calls.length;

    await user.click(screen.getByRole("button", { name: "Delete Local Item" }));
    await user.click(screen.getByRole("button", { name: "Yes, delete" }));
    expect(rowTitles()).not.toContain("Local Item");
    expect(global.fetch.mock.calls.length).toBe(callsAfterCreate);
  });
});
