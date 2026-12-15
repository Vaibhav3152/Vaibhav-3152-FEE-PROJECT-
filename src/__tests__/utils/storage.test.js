import { readJson, writeJson, removeKey } from "../../utils/storage.js";

describe("localStorage utilities", () => {
  test("writeJson then readJson returns the same value", () => {
    expect(writeJson("k", { a: [1, 2] })).toBe(true);
    expect(readJson("k", null)).toEqual({ a: [1, 2] });
  });

  test("readJson returns the fallback when the key does not exist", () => {
    expect(readJson("missing", "fallback")).toBe("fallback");
  });

  test("readJson returns the fallback when the stored text is not valid JSON", () => {
    window.localStorage.setItem("broken", "{not json");
    expect(readJson("broken", 42)).toBe(42);
  });

  test("removeKey deletes a value", () => {
    writeJson("gone", 1);
    expect(removeKey("gone")).toBe(true);
    expect(readJson("gone", null)).toBeNull();
  });

  test("never throws when the browser refuses storage (quota full / private mode)", () => {
    const spy = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    expect(writeJson("k", 1)).toBe(false);
    spy.mockRestore();

    const getSpy = jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(readJson("k", "safe")).toBe("safe");
    getSpy.mockRestore();

    const removeSpy = jest.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(removeKey("k")).toBe(false);
    removeSpy.mockRestore();
  });
});
