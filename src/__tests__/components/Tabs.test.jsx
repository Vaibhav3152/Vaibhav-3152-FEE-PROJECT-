import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Tabs from "../../components/ui/Tabs.jsx";

const tabs = [
  { id: "a", label: "Alpha", content: <p>alpha content</p> },
  { id: "b", label: "Beta", content: <p>beta content</p> },
  { id: "c", label: "Gamma", content: <p>gamma content</p> },
];

describe("Tabs", () => {
  test("shows the first tab by default", () => {
    render(<Tabs tabs={tabs} />);
    expect(screen.getByRole("tab", { name: "Alpha" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("alpha content");
    expect(screen.queryByText("beta content")).not.toBeInTheDocument();
  });

  test("can start on another tab", () => {
    render(<Tabs tabs={tabs} startTab="b" />);
    expect(screen.getByRole("tabpanel")).toHaveTextContent("beta content");
  });

  test("clicking a tab switches the panel and links it with aria", async () => {
    const user = userEvent.setup();
    render(<Tabs tabs={tabs} />);

    await user.click(screen.getByRole("tab", { name: "Gamma" }));

    expect(screen.getByRole("tab", { name: "Gamma" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Alpha" })).toHaveAttribute("aria-selected", "false");
    expect(screen.getByRole("tabpanel", { name: "Gamma" })).toHaveTextContent("gamma content");
  });

  test("arrow keys, Home and End move between the tabs", async () => {
    const user = userEvent.setup();
    render(<Tabs tabs={tabs} />);
    screen.getByRole("tab", { name: "Alpha" }).focus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Beta" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("beta content");

    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Gamma" })).toHaveFocus();
    await user.keyboard("{ArrowRight}"); // wraps
    expect(screen.getByRole("tab", { name: "Alpha" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}"); // wraps backwards
    expect(screen.getByRole("tab", { name: "Gamma" })).toHaveFocus();
    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "Alpha" })).toHaveFocus();
  });

  test("only the selected tab is in the Tab order (roving tabindex)", () => {
    render(<Tabs tabs={tabs} />);
    expect(screen.getByRole("tab", { name: "Alpha" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("tab", { name: "Beta" })).toHaveAttribute("tabindex", "-1");
  });
});
