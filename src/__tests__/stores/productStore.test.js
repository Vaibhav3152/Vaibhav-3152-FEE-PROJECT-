import { useProductStore, API_URL, PRODUCTS_PER_PAGE } from "../../store/productStore.js";

const answer = (body, { ok = true, status = 200 } = {}) => Promise.resolve({ ok, status, json: () => Promise.resolve(body) });
const urlOfCall = (n = 0) => global.fetch.mock.calls[n][0];

beforeEach(() => {
  global.fetch = jest.fn();
  useProductStore.setState({ products: [], totalProducts: 0, categories: [], loading: true, error: "" });
});

describe("product store", () => {
  test("uses the API address from the environment config, not a hardcoded one", () => {
    expect(API_URL).toBe("https://products.test");
  });

  test("fetchProducts stores the products and the total, and stops loading", async () => {
    global.fetch.mockReturnValue(answer({ products: [{ id: 1 }], total: 40 }));
    await useProductStore.getState().fetchProducts({});
    expect(useProductStore.getState()).toMatchObject({ products: [{ id: 1 }], totalProducts: 40, loading: false, error: "" });
  });

  test("it asks the right address for: all, search, category, sort and page", async () => {
    global.fetch.mockReturnValue(answer({ products: [], total: 0 }));
    const { fetchProducts } = useProductStore.getState();

    await fetchProducts({});
    expect(urlOfCall(0)).toBe(`${API_URL}/products?limit=${PRODUCTS_PER_PAGE}&skip=0`);

    await fetchProducts({ search: "red phone" });
    expect(urlOfCall(1)).toBe(`${API_URL}/products/search?q=red%20phone&limit=${PRODUCTS_PER_PAGE}&skip=0`);

    await fetchProducts({ category: "laptops", page: 3 });
    expect(urlOfCall(2)).toBe(`${API_URL}/products/category/laptops?limit=${PRODUCTS_PER_PAGE}&skip=${PRODUCTS_PER_PAGE * 2}`);

    await fetchProducts({ sortBy: "price", order: "desc" });
    expect(urlOfCall(3)).toContain("&sortBy=price&order=desc");
  });

  test("a failed request stores a friendly error", async () => {
    global.fetch.mockReturnValue(answer({}, { ok: false, status: 404 }));
    await useProductStore.getState().fetchProducts({});
    expect(useProductStore.getState().loading).toBe(false);
    expect(useProductStore.getState().error).toMatch(/404/);
  });

  test("fetchCategories stores the list, and a failure is silent", async () => {
    global.fetch.mockReturnValueOnce(answer(["beauty", "laptops"]));
    await useProductStore.getState().fetchCategories();
    expect(useProductStore.getState().categories).toEqual(["beauty", "laptops"]);

    global.fetch.mockReturnValue(answer({}, { ok: false, status: 404 }));
    await expect(useProductStore.getState().fetchCategories()).resolves.toBeUndefined();
    expect(useProductStore.getState().categories).toEqual(["beauty", "laptops"]);
  });
});
