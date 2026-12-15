import { fetchJson, getFriendlyError, prettyCategory } from "../../utils/api.js";

// helper: a fake fetch() answer
const answer = (body, { ok = true, status = 200 } = {}) => Promise.resolve({ ok, status, json: () => Promise.resolve(body) });

beforeEach(() => {
  global.fetch = jest.fn();
});

describe("fetchJson", () => {
  test("returns the parsed JSON for a successful response", async () => {
    global.fetch.mockReturnValueOnce(answer({ hello: "world" }));
    await expect(fetchJson("https://x.test")).resolves.toEqual({ hello: "world" });
    expect(global.fetch).toHaveBeenCalledWith("https://x.test", undefined);
  });

  test("throws an error that remembers the HTTP status when response.ok is false", async () => {
    global.fetch.mockReturnValueOnce(answer({}, { ok: false, status: 404 }));
    await expect(fetchJson("https://x.test")).rejects.toMatchObject({ status: 404, message: "Request failed with status 404" });
  });
});

describe("getFriendlyError", () => {
  test.each([
    [{ status: 404 }, /404/],
    [{ status: 401 }, /API key/],
    [{ status: 429 }, /Too many requests/],
    [{ status: 500 }, /server is having problems/],
  ])("explains %p", (error, expected) => {
    expect(getFriendlyError(error)).toMatch(expected);
  });

  test("falls back to the error message, then to a generic sentence", () => {
    expect(getFriendlyError(new Error("Movie not found!"))).toBe("Movie not found!");
    expect(getFriendlyError({})).toBe("Something went wrong.");
  });

  test("says the user is offline when the browser reports it", () => {
    jest.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
    expect(getFriendlyError(new TypeError("x"))).toMatch(/offline/i);
    jest.restoreAllMocks();
  });
});

describe("prettyCategory", () => {
  test("turns a slug into a readable label", () => {
    expect(prettyCategory("mens-shirts")).toBe("Mens shirts");
    expect(prettyCategory("beauty")).toBe("Beauty");
  });
});
