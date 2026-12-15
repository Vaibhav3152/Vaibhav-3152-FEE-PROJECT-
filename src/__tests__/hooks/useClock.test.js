import { renderHook, act } from "@testing-library/react";
import { useClock } from "../../hooks/useClock.js";

describe("useClock", () => {
  beforeEach(() => jest.useFakeTimers({ now: new Date(2026, 0, 1, 10, 0, 0) }));
  afterEach(() => jest.useRealTimers());

  test("returns the current time and ticks forward", () => {
    const { result } = renderHook(() => useClock(1000));
    const start = result.current.getTime();

    act(() => jest.advanceTimersByTime(3000));
    expect(result.current.getTime() - start).toBe(3000);
  });

  test("stops its timer when the component goes away", () => {
    const clear = jest.spyOn(global, "clearInterval");
    const { unmount } = renderHook(() => useClock(1000));
    unmount();
    expect(clear).toHaveBeenCalled();
  });
});
