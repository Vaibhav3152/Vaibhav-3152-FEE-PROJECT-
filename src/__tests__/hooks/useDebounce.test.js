import { renderHook, act } from "@testing-library/react";
import { useDebounce } from "../../hooks/useDebounce.js";

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe("useDebounce", () => {
  test("starts with the first value immediately", () => {
    const { result } = renderHook(() => useDebounce("a", 500));
    expect(result.current).toBe("a");
  });

  test("only updates after the delay has passed with no new changes", () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 500), { initialProps: { value: "a" } });

    rerender({ value: "ab" });
    act(() => jest.advanceTimersByTime(499));
    expect(result.current).toBe("a");

    act(() => jest.advanceTimersByTime(1));
    expect(result.current).toBe("ab");
  });

  test("typing quickly keeps restarting the timer, so only the LAST value arrives", () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 500), { initialProps: { value: "" } });

    ["b", "ba", "bat"].forEach((value) => {
      rerender({ value });
      act(() => jest.advanceTimersByTime(300));
    });
    expect(result.current).toBe("");

    act(() => jest.advanceTimersByTime(500));
    expect(result.current).toBe("bat");
  });
});
