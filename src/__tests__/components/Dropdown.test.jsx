import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Dropdown from "../../components/ui/Dropdown.jsx";

function setup() {
  const items = [
    { label: "One", onClick: jest.fn(), isActive: true },
    { label: "Two", onClick: jest.fn() },
    { label: "Three", onClick: jest.fn() },
  ];
  render(
    <div>
      <Dropdown buttonText="Sort" items={items} />
      <p>outside</p>
    </div>
  );
  return { items, user: userEvent.setup() };
}

describe("Dropdown", () => {
  test("is closed at first and announces that it has a menu", () => {
    setup();
    const button = screen.getByRole("button", { name: /Sort/ });
    expect(button).toHaveAttribute("aria-haspopup", "menu");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  test("opens when clicked and lists the items", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: /Sort/ }));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem").map((el) => el.textContent)).toEqual(["One", "Two", "Three"]);
    expect(screen.getByRole("button", { name: /Sort/ })).toHaveAttribute("aria-expanded", "true");
  });

  test("picking an item runs its action and closes the menu", async () => {
    const { user, items } = setup();
    await user.click(screen.getByRole("button", { name: /Sort/ }));
    await user.click(screen.getByRole("menuitem", { name: "Two" }));
    expect(items[1].onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  test("closes when you click outside", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: /Sort/ }));
    await user.click(screen.getByText("outside"));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  test("keyboard: arrows move between items and Escape closes it", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: /Sort/ }));
    expect(screen.getByRole("menuitem", { name: "One" })).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Two" })).toHaveFocus();
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(screen.getByRole("menuitem", { name: "Three" })).toHaveFocus(); // wraps around

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sort/ })).toHaveFocus();
  });

  test("ArrowDown on the closed button opens the menu", async () => {
    const { user } = setup();
    screen.getByRole("button", { name: /Sort/ }).focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });
});
