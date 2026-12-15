import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useLocation, Link } from "react-router-dom";
import AppRoutes from "../../AppRoutes.jsx";
import { useCartStore } from "../../store/cartStore.js";
import { useWatchlistStore } from "../../store/watchlistStore.js";
import { useActivityStore } from "../../store/activityStore.js";
import { renderWithProviders } from "../../test/renderWithProviders.jsx";

// In the real app a window gives AppRoutes its address. Here the router's own
// address plays that role, so navigate("/dashboard") really changes the page.
function Harness() {
  const { pathname } = useLocation();
  return (
    <>
      <Link to="/dashboard">go-dashboard</Link>
      <AppRoutes path={pathname} />
    </>
  );
}

const fill = async (user, label, value) => user.type(screen.getByLabelText(label), value);

async function registerAda(user) {
  await fill(user, "Full name", "Ada Lovelace");
  await fill(user, "Email", "ada@example.com");
  await fill(user, "Age", "30");
  await user.selectOptions(screen.getByLabelText("I am a..."), "developer");
  await fill(user, "Password", "Secret123");
  await fill(user, "Repeat password", "Secret123");
  await user.click(screen.getByLabelText("I accept the terms"));
  await user.click(screen.getByRole("button", { name: "Create account" }));
}

beforeEach(() => {
  useCartStore.setState({ items: [] });
  useWatchlistStore.setState({ movies: [] });
  useActivityStore.getState().clearActivity();
});

describe("Registration form validation", () => {
  test("submitting an empty form shows every error and does not create an account", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />, { route: "/register" });
    await user.click(await screen.findByRole("button", { name: "Create account" }));

    expect(screen.getByText("Full name is required.")).toBeInTheDocument();
    expect(screen.getByText("Email is required.")).toBeInTheDocument();
    expect(screen.getByText("Age is required.")).toBeInTheDocument();
    expect(screen.getByText("Please choose a role.")).toBeInTheDocument();
    expect(screen.getByText("Password is required.")).toBeInTheDocument();
    expect(screen.getByText("You must accept the terms.")).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem("nebula-accounts") ?? "[]")).toEqual([]);
  });

  test("shows specific messages: bad email, weak password, mismatch", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />, { route: "/register" });
    await screen.findByLabelText("Email");

    await fill(user, "Email", "not-an-email");
    await fill(user, "Password", "abc");
    await fill(user, "Repeat password", "different");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(screen.getByText("Enter a valid email like name@example.com.")).toBeInTheDocument();
    expect(screen.getByText("Use at least 8 characters.")).toBeInTheDocument();
    expect(screen.getByText("The passwords do not match.")).toBeInTheDocument();
  });

  test("the strength meter reacts while typing and 'Show passwords' reveals the text", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />, { route: "/register" });
    await screen.findByLabelText("Password");
    expect(screen.queryByTestId("strength")).not.toBeInTheDocument();

    await fill(user, "Password", "Abcdefg1");
    expect(screen.getByTestId("strength")).toHaveTextContent(/Strength:/);

    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
    await user.click(screen.getByLabelText("Show passwords"));
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
  });

  test("the page warns that the demo login is not real security", async () => {
    renderWithProviders(<Harness />, { route: "/register" });
    expect(await screen.findByRole("note")).toHaveTextContent(/demo|not secure|not production/i);
  });
});

describe("Register, protected dashboard, logout and login", () => {
  test("the dashboard is protected: a guest sees 'Please log in'", async () => {
    renderWithProviders(<Harness />, { route: "/dashboard" });
    expect(await screen.findByRole("heading", { name: "Please log in" })).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/register/login");
  });

  test("register -> lands on the dashboard -> log out -> log in again", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />, { route: "/register" });
    await screen.findByRole("heading", { name: "Create an account" });

    await registerAda(user);
    expect(screen.getByRole("button", { name: "Creating account..." })).toBeDisabled();

    // registering redirects to the (now allowed) dashboard
    expect(await screen.findByRole("heading", { name: "Hello, Ada" }, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByRole("tablist")).toBeInTheDocument();

    // the account is kept in localStorage (demo only!)
    expect(window.localStorage.getItem("nebula-accounts")).toContain("ada@example.com");

    await user.click(screen.getByRole("tab", { name: "Profile" }));
    expect(screen.getByText("ada@example.com")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Log out" }));
    expect(await screen.findByRole("heading", { name: "Please log in" })).toBeInTheDocument();

    // log in with a wrong password first
    await user.click(screen.getByRole("link", { name: "Log in" }));
    await fill(user, "Email", "ada@example.com");
    await fill(user, "Password", "Wrong123");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Hello, Ada" })).not.toBeInTheDocument();

    // then with the right one
    await user.clear(screen.getByLabelText("Password"));
    await fill(user, "Password", "Secret123");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByRole("heading", { name: "Hello, Ada" })).toBeInTheDocument();
  }, 20000);

  test("registering the same email twice is refused", async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      "nebula-accounts",
      JSON.stringify([{ fullName: "Ada", email: "ada@example.com", age: 30, role: "developer", password: "Secret123" }])
    );
    renderWithProviders(<Harness />, { route: "/register" });
    await screen.findByRole("heading", { name: "Create an account" });

    await registerAda(user);
    expect(await screen.findByRole("alert", {}, { timeout: 3000 })).toHaveTextContent(/already/i);
    expect(screen.queryByRole("heading", { name: /Hello/ })).not.toBeInTheDocument();
  });

  test("logging in with an existing account goes straight to the dashboard", async () => {
    window.localStorage.setItem("nebula-accounts", JSON.stringify([{ fullName: "Ada Lovelace", email: "ada@example.com", age: 30, role: "developer", password: "Secret123" }]));
    const user = userEvent.setup();
    renderWithProviders(<Harness />, { route: "/register/login" });
    await fill(user, "Email", "ada@example.com");
    await fill(user, "Password", "Secret123");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByRole("heading", { name: "Hello, Ada" })).toBeInTheDocument();
  });

  test("an unknown address shows the 404 page", async () => {
    renderWithProviders(<Harness />, { route: "/nope/nothing" });
    expect(await screen.findByText(/404/)).toBeInTheDocument();
  });
});
