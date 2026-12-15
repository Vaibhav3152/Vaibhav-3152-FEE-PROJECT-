import { render, act } from "@testing-library/react";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll.js";

let observers;

beforeEach(() => {
  observers = [];
  window.IntersectionObserver = class {
    constructor(callback) {
      this.callback = callback;
      this.disconnect = jest.fn();
      this.observe = jest.fn();
      observers.push(this);
    }
  };
});

function List({ onReachEnd, canLoad }) {
  const ref = useInfiniteScroll(onReachEnd, canLoad);
  return <div ref={ref} data-testid="sentinel" />;
}

describe("useInfiniteScroll", () => {
  test("calls onReachEnd when the bottom marker becomes visible", () => {
    const onReachEnd = jest.fn();
    render(<List onReachEnd={onReachEnd} canLoad />);

    act(() => observers[0].callback([{ isIntersecting: false }]));
    expect(onReachEnd).not.toHaveBeenCalled();

    act(() => observers[0].callback([{ isIntersecting: true }]));
    expect(onReachEnd).toHaveBeenCalledTimes(1);
  });

  test("does not observe anything while loading is not allowed", () => {
    render(<List onReachEnd={jest.fn()} canLoad={false} />);
    expect(observers).toHaveLength(0);
  });

  test("re-subscribes with the newest callback when it changes", () => {
    const first = jest.fn();
    const second = jest.fn();
    const { rerender } = render(<List onReachEnd={first} canLoad />);
    rerender(<List onReachEnd={second} canLoad />);

    expect(observers[0].disconnect).toHaveBeenCalled();
    act(() => observers[1].callback([{ isIntersecting: true }]));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalled();
  });

  test("stops observing when the list disappears", () => {
    const { unmount } = render(<List onReachEnd={jest.fn()} canLoad />);
    unmount();
    expect(observers[0].disconnect).toHaveBeenCalled();
  });
});
