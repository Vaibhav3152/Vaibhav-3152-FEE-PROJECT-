import { getTotalItems, getTotalPrice, formatPrice } from "../../utils/cart.js";

const items = [
  { id: 1, title: "A", price: 10, quantity: 2 },
  { id: 2, title: "B", price: 5.5, quantity: 1 },
];

describe("cart calculations", () => {
  test("getTotalItems adds up the quantities", () => {
    expect(getTotalItems(items)).toBe(3);
  });

  test("getTotalPrice multiplies price by quantity and adds everything", () => {
    expect(getTotalPrice(items)).toBe(25.5);
  });

  test("an empty cart is 0 items and $0", () => {
    expect(getTotalItems([])).toBe(0);
    expect(getTotalPrice([])).toBe(0);
  });

  test("getTotalPrice does not show floating point noise", () => {
    expect(getTotalPrice([{ id: 1, price: 0.1, quantity: 1 }, { id: 2, price: 0.2, quantity: 1 }])).toBe(0.3);
  });

  test("formatPrice always shows two decimals with a dollar sign", () => {
    expect(formatPrice(5)).toBe("$5.00");
    expect(formatPrice("12.345")).toBe("$12.35");
  });
});
