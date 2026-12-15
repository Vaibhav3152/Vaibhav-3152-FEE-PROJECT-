import { getUsageStats, getTotalLaunches, getWatchlistByDecade } from "../../utils/dashboard.js";

const apps = [
  { id: "notes", name: "Notes" },
  { id: "shop", name: "Shop" },
  { id: "help", name: "Help" },
];

describe("dashboard statistics", () => {
  test("getUsageStats sorts by count and adds percentages of the biggest", () => {
    expect(getUsageStats({ notes: 2, shop: 4 }, apps)).toEqual([
      { id: "shop", name: "Shop", count: 4, percent: 100 },
      { id: "notes", name: "Notes", count: 2, percent: 50 },
    ]);
  });

  test("apps that were never opened are not listed", () => {
    expect(getUsageStats({ notes: 1 }, apps).map((r) => r.id)).toEqual(["notes"]);
    expect(getUsageStats({}, apps)).toEqual([]);
  });

  test("ties are sorted by name", () => {
    expect(getUsageStats({ shop: 1, notes: 1 }, apps).map((r) => r.id)).toEqual(["notes", "shop"]);
  });

  test("getTotalLaunches adds everything", () => {
    expect(getTotalLaunches({ a: 2, b: 3 })).toBe(5);
    expect(getTotalLaunches({})).toBe(0);
  });

  test("getWatchlistByDecade groups movies, newest decade first", () => {
    const movies = [{ Year: "1999" }, { Year: "1994" }, { Year: "2008–2013" }, { Year: "N/A" }];
    expect(getWatchlistByDecade(movies)).toEqual([
      { label: "2000s", count: 1, percent: 50 },
      { label: "1990s", count: 2, percent: 100 },
    ]);
  });

  test("getWatchlistByDecade handles an empty list", () => {
    expect(getWatchlistByDecade([])).toEqual([]);
  });
});
