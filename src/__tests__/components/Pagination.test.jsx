import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Pagination from "../../components/ui/Pagination.jsx";

describe("Pagination", () => {
  test("renders nothing when there is only one page", () => {
    const { container } = render(<Pagination page={1} totalPages={1} onPageChange={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  test("marks the current page and disables Previous on page 1", () => {
    render(<Pagination page={1} totalPages={5} onPageChange={() => {}} />);
    expect(screen.getByRole("button", { name: "1" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
  });

  test("disables Next on the last page", () => {
    render(<Pagination page={5} totalPages={5} onPageChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });

  test("clicking Next, Previous and a number asks for that page", async () => {
    const user = userEvent.setup();
    const onPageChange = jest.fn();
    render(<Pagination page={3} totalPages={5} onPageChange={onPageChange} />);

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onPageChange).toHaveBeenLastCalledWith(4);
    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(onPageChange).toHaveBeenLastCalledWith(2);
    await user.click(screen.getByRole("button", { name: "5" }));
    expect(onPageChange).toHaveBeenLastCalledWith(5);
  });

  test("shows only a window of 5 numbers for a long list", () => {
    render(<Pagination page={10} totalPages={20} onPageChange={() => {}} />);
    const numbers = screen.getAllByRole("button").map((b) => b.textContent).filter((t) => /^\d+$/.test(t));
    expect(numbers).toEqual(["8", "9", "10", "11", "12"]);
  });
});
