import { formatTime, formatDate, timeAgo } from "../../utils/format.js";

describe("format helpers", () => {
  const date = new Date(2026, 0, 5, 9, 7, 0); // 5 Jan 2026, 09:07

  test("formatTime shows hours and minutes", () => {
    expect(formatTime(date)).toMatch(/9:07|09:07/);
  });

  test("formatDate includes the day number", () => {
    expect(formatDate(date)).toMatch(/5/);
  });

  describe("timeAgo", () => {
    const now = 1_000_000_000_000;
    test.each([
      [now - 10_000, "just now"],
      [now - 5 * 60_000, "5 min ago"],
      [now - 3 * 3_600_000, "3 h ago"],
      [now - 2 * 86_400_000, "2 d ago"],
      [now + 5_000, "just now"], // a time in the "future" never shows a negative number
    ])("%p -> %s", (time, expected) => {
      expect(timeAgo(time, now)).toBe(expected);
    });
  });
});
