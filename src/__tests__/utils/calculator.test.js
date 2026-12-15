import { calculate } from "../../utils/calculator.js";

describe("calculate", () => {
  test.each([
    [2, 3, "+", 5],
    [10, 4, "-", 6],
    [6, 7, "x", 42],
    [9, 3, "/", 3],
  ])("%p %s %p = %p", (a, b, sign, expected) => {
    expect(calculate(a, b, sign)).toBe(expected);
  });

  test("dividing by zero gives Error", () => {
    expect(calculate(5, 0, "/")).toBe("Error");
  });

  test("0.1 + 0.2 is exactly 0.3", () => {
    expect(calculate(0.1, 0.2, "+")).toBe(0.3);
  });

  test("an unknown sign returns the second number", () => {
    expect(calculate(1, 9, "?")).toBe(9);
  });
});
