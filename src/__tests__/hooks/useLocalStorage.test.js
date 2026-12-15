import { renderHook, act } from "@testing-library/react";
import { useLocalStorage } from "../../hooks/useLocalStorage.js";

describe("useLocalStorage", () => {
  test("returns the starting value when nothing is saved", () => {
    const { result } = renderHook(() => useLocalStorage("k", "start"));
    expect(result.current[0]).toBe("start");
  });

  test("saves every change in localStorage", () => {
    const { result } = renderHook(() => useLocalStorage("k", 0));
    act(() => result.current[1](5));
    expect(result.current[0]).toBe(5);
    expect(JSON.parse(window.localStorage.getItem("k"))).toBe(5);
  });

  test("reads an existing value (survives a refresh)", () => {
    window.localStorage.setItem("k", JSON.stringify({ a: 1 }));
    const { result } = renderHook(() => useLocalStorage("k", null));
    expect(result.current[0]).toEqual({ a: 1 });
  });

  test("works like useState: the function form gets the old value", () => {
    const { result } = renderHook(() => useLocalStorage("k", 1));
    act(() => result.current[1]((old) => old + 1));
    expect(result.current[0]).toBe(2);
  });

  test("falls back to the starting value when the saved text is broken", () => {
    window.localStorage.setItem("k", "{broken");
    const { result } = renderHook(() => useLocalStorage("k", "safe"));
    expect(result.current[0]).toBe("safe");
  });
});
