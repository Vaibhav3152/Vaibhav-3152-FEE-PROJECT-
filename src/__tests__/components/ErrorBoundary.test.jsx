import { render, screen } from "@testing-library/react";
import ErrorBoundary from "../../components/ErrorBoundary.jsx";

function Bomb({ explode }) {
  if (explode) throw new Error("kaboom");
  return <p>I am fine</p>;
}

beforeEach(() => {
  // React logs every caught error; keep the test output clean
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => console.error.mockRestore());

describe("ErrorBoundary", () => {
  test("renders its children when nothing is wrong", () => {
    render(
      <ErrorBoundary>
        <Bomb explode={false} />
      </ErrorBoundary>
    );
    expect(screen.getByText("I am fine")).toBeInTheDocument();
  });

  test("shows a friendly fallback instead of crashing when a child throws", () => {
    render(
      <ErrorBoundary>
        <Bomb explode />
      </ErrorBoundary>
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
    expect(screen.getByRole("button", { name: "Reload page" })).toBeInTheDocument();
  });

  test("a crash in ONE boundary does not take down its sibling", () => {
    render(
      <>
        <ErrorBoundary>
          <Bomb explode />
        </ErrorBoundary>
        <ErrorBoundary>
          <Bomb explode={false} />
        </ErrorBoundary>
      </>
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("I am fine")).toBeInTheDocument();
  });

  test("technical details are never shown to the user", () => {
    render(
      <ErrorBoundary>
        <Bomb explode />
      </ErrorBoundary>
    );
    expect(screen.queryByText(/kaboom/)).not.toBeInTheDocument();
  });
});
