import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CalculatorApp from "../../apps/CalculatorApp.jsx";
import TerminalApp from "../../apps/TerminalApp.jsx";
import HelpApp from "../../apps/HelpApp.jsx";
import { renderWithProviders } from "../../test/renderWithProviders.jsx";

const display = () => screen.getByRole("status", { name: "Calculator display" });

async function press(user, ...keys) {
  const names = { "/": "divide", x: "multiply", "-": "subtract", "+": "add", "=": "equals", ".": "decimal point" };
  for (const key of keys) {
    const name = names[key];
    await user.click(name ? screen.getByRole("button", { name }) : screen.getByRole("button", { name: key, exact: true }));
  }
}

describe("CalculatorApp", () => {
  test("starts at 0 and builds numbers digit by digit", async () => {
    const user = userEvent.setup();
    render(<CalculatorApp />);
    expect(display()).toHaveTextContent("0");
    await press(user, "1", "2", ".", "5");
    expect(display()).toHaveTextContent("12.5");
  });

  test("adds, subtracts, multiplies and divides", async () => {
    const user = userEvent.setup();
    render(<CalculatorApp />);
    await press(user, "7", "+", "5", "=");
    expect(display()).toHaveTextContent("12");
    await press(user, "-", "2", "=");
    expect(display()).toHaveTextContent("10");
    await press(user, "x", "3", "=");
    expect(display()).toHaveTextContent("30");
    await press(user, "/", "4", "=");
    expect(display()).toHaveTextContent("7.5");
  });

  test("chains operations left to right (2 + 3 x 4 = 20)", async () => {
    const user = userEvent.setup();
    render(<CalculatorApp />);
    await press(user, "2", "+", "3", "x", "4", "=");
    expect(display()).toHaveTextContent("20");
  });

  test("dividing by zero shows Error, and the next digit recovers", async () => {
    const user = userEvent.setup();
    render(<CalculatorApp />);
    await press(user, "5", "/", "0", "=");
    expect(display()).toHaveTextContent("Error");
    await press(user, "8");
    expect(display()).toHaveTextContent("8");
  });

  test("Clear resets, +/- flips the sign, and a second '.' is ignored", async () => {
    const user = userEvent.setup();
    render(<CalculatorApp />);
    await press(user, "9", ".", "5", ".", "1");
    expect(display()).toHaveTextContent("9.51");

    await user.click(screen.getByRole("button", { name: "Change sign" }));
    expect(display()).toHaveTextContent("-9.51");

    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(display()).toHaveTextContent("0");
  });

  test("pressing two operators in a row just replaces the first (1 + x 3 = 3)", async () => {
    const user = userEvent.setup();
    render(<CalculatorApp />);
    await press(user, "1", "+", "x", "3", "=");
    expect(display()).toHaveTextContent("3");
  });

  test("starting a number with '.' gives 0.", async () => {
    const user = userEvent.setup();
    render(<CalculatorApp />);
    await press(user, ".", "5");
    expect(display()).toHaveTextContent("0.5");
  });
});

describe("TerminalApp", () => {
  const type = async (user, text) => user.type(screen.getByRole("textbox"), text + "{Enter}");

  test("greets the user and shows a guest prompt", () => {
    renderWithProviders(<TerminalApp onOpenApp={() => true} />);
    expect(screen.getByText(/Welcome to Nebula OS terminal/)).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveFocus();
    expect(screen.getAllByText("guest@nebula:~$").length).toBeGreaterThan(0);
  });

  test("help, whoami, echo and date work and the input is cleared", async () => {
    const user = userEvent.setup();
    renderWithProviders(<TerminalApp onOpenApp={() => true} />);

    await type(user, "help");
    expect(screen.getByText(/Available commands/)).toBeInTheDocument();
    await type(user, "whoami");
    expect(screen.getAllByText("guest").length).toBeGreaterThan(0);
    await type(user, "echo Hello   World");
    expect(screen.getByRole("log").textContent).toContain("Hello   World"); // spaces kept as typed
    await type(user, "date");
    expect(screen.getByRole("log")).toHaveTextContent(/20\d\d/);
    expect(screen.getByRole("textbox")).toHaveValue("");
  });

  test("an unknown command is reported, an empty line does nothing", async () => {
    const user = userEvent.setup();
    renderWithProviders(<TerminalApp onOpenApp={() => true} />);
    await type(user, "dance");
    expect(screen.getByText("Nebula OS: command not found: dance")).toBeInTheDocument();

    const before = screen.getByRole("log").children.length;
    await user.type(screen.getByRole("textbox"), "{Enter}");
    expect(screen.getByRole("log").children.length).toBe(before);
  });

  test("open <app> asks the desktop to open it and reports failure for unknown apps", async () => {
    const user = userEvent.setup();
    const onOpenApp = jest.fn((name) => name === "notes");
    renderWithProviders(<TerminalApp onOpenApp={onOpenApp} />);

    await type(user, "open Notes");
    expect(onOpenApp).toHaveBeenCalledWith("notes");
    expect(screen.getByText("Opening notes...")).toBeInTheDocument();

    await type(user, "open nothing");
    expect(screen.getByText('Nebula OS: could not find an app called "nothing"')).toBeInTheDocument();
  });

  test("clear empties the screen", async () => {
    const user = userEvent.setup();
    renderWithProviders(<TerminalApp onOpenApp={() => true} />);
    await type(user, "echo hi");
    await type(user, "clear");
    expect(screen.queryByText(/Welcome/)).not.toBeInTheDocument();
    expect(screen.queryByText("hi")).not.toBeInTheDocument();
  });

  test("a logged-in user's first name is used in the prompt and by whoami", async () => {
    window.localStorage.setItem("nebula-user", JSON.stringify({ fullName: "Ada Lovelace", email: "a@b.co", role: "student", age: 20 }));
    const user = userEvent.setup();
    renderWithProviders(<TerminalApp onOpenApp={() => true} />);
    expect(screen.getAllByText("ada@nebula:~$").length).toBeGreaterThan(0);
    await type(user, "whoami");
    expect(screen.getAllByText("ada").length).toBeGreaterThan(0);
  });
});

describe("HelpApp", () => {
  test("lists the help topics and expands one at a time", async () => {
    const user = userEvent.setup();
    render(<HelpApp />);
    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBeGreaterThanOrEqual(6);

    await user.click(screen.getByRole("button", { name: /Keyboard shortcuts/ }));
    expect(screen.getByText(/Ctrl\+Space opens the Start menu/)).toBeVisible();
    expect(screen.getByRole("button", { name: /Keyboard shortcuts/ })).toHaveAttribute("aria-expanded", "true");
  });
});
