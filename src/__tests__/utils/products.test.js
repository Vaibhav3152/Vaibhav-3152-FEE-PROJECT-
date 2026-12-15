import { filterProducts, sortProducts, getProductStats, productSortOptions } from "../../utils/products.js";

const products = [
  { id: 1, title: "Phone", category: "smartphones", price: 500, stock: 3 },
  { id: 2, title: "Apple", category: "groceries", price: 2, stock: 100 },
  { id: 3, title: "Laptop", category: "laptops", price: 1200, stock: 0 },
];

describe("filterProducts", () => {
  test("returns every product for an empty search", () => {
    expect(filterProducts(products, "")).toBe(products);
    expect(filterProducts(products, "   ")).toBe(products);
  });

  test("matches the title, ignoring upper and lower case", () => {
    expect(filterProducts(products, "PHONE").map((p) => p.id)).toEqual([1]);
  });

  test("matches the category too", () => {
    expect(filterProducts(products, "grocer").map((p) => p.id)).toEqual([2]);
  });

  test("returns an empty list when nothing matches", () => {
    expect(filterProducts(products, "zzz")).toEqual([]);
  });
});

describe("sortProducts", () => {
  const ids = (list) => list.map((p) => p.id);

  test("sorts by title A-Z", () => {
    expect(ids(sortProducts(products, "title"))).toEqual([2, 3, 1]);
  });

  test("sorts by price in both directions", () => {
    expect(ids(sortProducts(products, "price-asc"))).toEqual([2, 1, 3]);
    expect(ids(sortProducts(products, "price-desc"))).toEqual([3, 1, 2]);
  });

  test("sorts by stock, most first", () => {
    expect(ids(sortProducts(products, "stock"))).toEqual([2, 1, 3]);
  });

  test("keeps the original order for the default key", () => {
    expect(ids(sortProducts(products, "id"))).toEqual([1, 2, 3]);
  });

  test("never changes the array it was given", () => {
    const before = ids(products);
    sortProducts(products, "price-desc");
    expect(ids(products)).toEqual(before);
  });

  test("every sort option offered in the UI is handled", () => {
    productSortOptions.forEach((option) => {
      expect(sortProducts(products, option.value)).toHaveLength(3);
    });
  });
});

describe("getProductStats", () => {
  test("counts products, units and inventory value", () => {
    expect(getProductStats(products)).toEqual({ count: 3, totalStock: 103, inventoryValue: 1700 });
  });

  test("works for an empty list", () => {
    expect(getProductStats([])).toEqual({ count: 0, totalStock: 0, inventoryValue: 0 });
  });
});
