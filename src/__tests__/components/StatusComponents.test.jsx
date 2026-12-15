import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoadingMessage, ErrorMessage, EmptyMessage } from "../../components/ui/StatusMessage.jsx";
import { SkeletonGrid, SkeletonRows } from "../../components/ui/Skeleton.jsx";
import OfflineBanner from "../../components/ui/OfflineBanner.jsx";
import BarList from "../../components/ui/BarList.jsx";

describe("loading, error and empty states", () => {
  test("LoadingMessage is announced politely as a status", () => {
    render(<LoadingMessage text="Searching..." />);
    expect(screen.getByRole("status")).toHaveTextContent("Searching...");
  });

  test("ErrorMessage shows the message as an alert with a working retry button", async () => {
    const user = userEvent.setup();
    const onRetry = jest.fn();
    render(<ErrorMessage message="Server is down" onRetry={onRetry} />);

    expect(screen.getByRole("alert")).toHaveTextContent("Server is down");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test("ErrorMessage has no retry button when there is nothing to retry", () => {
    render(<ErrorMessage message="Not found" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  test("ErrorMessage explains that the user is OFFLINE instead of the API error", () => {
    render(<ErrorMessage message="Network problem" onRetry={() => {}} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Network problem");

    act(() => window.dispatchEvent(new Event("offline")));

    expect(screen.getByRole("alert")).toHaveTextContent("You are offline");
    expect(screen.queryByText("Network problem")).not.toBeInTheDocument();
    act(() => window.dispatchEvent(new Event("online")));
  });

  test("EmptyMessage shows the text, an optional hint and an optional action", () => {
    render(<EmptyMessage text="No notes" hint="Write one" action={<button type="button">Create</button>} />);
    expect(screen.getByText("No notes")).toBeInTheDocument();
    expect(screen.getByText("Write one")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create" })).toBeInTheDocument();
  });

  test("skeleton loaders render placeholders plus a text for screen readers", () => {
    const { container } = render(
      <>
        <SkeletonGrid count={3} label="Loading products..." />
        <SkeletonRows count={2} label="Loading rows..." />
      </>
    );
    expect(container.querySelectorAll(".skeleton-card")).toHaveLength(3);
    expect(container.querySelectorAll(".skeleton--row")).toHaveLength(2);
    expect(screen.getByText("Loading products...")).toBeInTheDocument();
    expect(screen.getAllByRole("status")[0]).toHaveAttribute("aria-busy", "true");
  });
});

describe("OfflineBanner", () => {
  test("is hidden while online and appears when the connection drops", () => {
    render(<OfflineBanner />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    act(() => window.dispatchEvent(new Event("offline")));
    expect(screen.getByRole("status")).toHaveTextContent(/You are offline/);

    act(() => window.dispatchEvent(new Event("online")));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});

describe("BarList", () => {
  test("shows each row's label and number as real text", () => {
    render(<BarList rows={[{ label: "Notes", count: 4, percent: 100 }, { label: "Shop", count: 2, percent: 50 }]} emptyText="none" />);
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Notes4");
    expect(items[1]).toHaveTextContent("Shop2");
  });

  test("shows the empty text when there are no rows", () => {
    render(<BarList rows={[]} emptyText="Nothing yet" />);
    expect(screen.getByText("Nothing yet")).toBeInTheDocument();
  });
});
