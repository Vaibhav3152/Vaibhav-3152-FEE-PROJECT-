import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import StartMenu from "../../components/StartMenu.jsx";
import { appList } from "../../config/apps.js";

function setup(props = {}) {
  const handlers = { onOpenApp: jest.fn(), onLogout: jest.fn(), onClose: jest.fn() };
  const startButtonRef = { current: document.createElement("button") };
  document.body.appendChild(startButtonRef.current);
  render(<StartMenu apps={appList} recentIds={[]} user={null} startButtonRef={startButtonRef} {...handlers} {...props} />);
  return { handlers, startButtonRef, user: userEvent.setup() };
}

describe("StartMenu", () => {
  test("lists every installed application and focuses the search box", () => {
    setup();
    expect(screen.getByRole("dialog", { name: "Start menu" })).toBeInTheDocument();
    const list = screen.getByRole("heading", { name: "All apps" }).nextElementSibling;
    expect(list.querySelectorAll("li")).toHaveLength(appList.length);
    appList.forEach((app) => expect(screen.getByRole("button", { name: new RegExp("^" + app.name + "\\s[A-Z]") })).toBeInTheDocument());
    expect(screen.getByRole("searchbox", { name: "Search apps" })).toHaveFocus();
  });

  test("clicking an app opens it and closes the menu", async () => {
    const { handlers, user } = setup();
    await user.click(screen.getByRole("button", { name: /^Calculator\s[A-Z]/ }));
    expect(handlers.onOpenApp).toHaveBeenCalledWith("calculator", undefined);
    expect(handlers.onClose).toHaveBeenCalled();
  });

  test("search filters the list by name or description", async () => {
    const { user } = setup();
    await user.type(screen.getByRole("searchbox"), "calc");
    expect(screen.getByRole("button", { name: /^Calculator\s[A-Z]/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Terminal\s[A-Z]/ })).not.toBeInTheDocument();

    await user.clear(screen.getByRole("searchbox"));
    await user.type(screen.getByRole("searchbox"), "movies");
    expect(screen.getByRole("button", { name: /^Movies\s[A-Z]/ })).toBeInTheDocument();
  });

  test("Enter in the search box opens the first result", async () => {
    const { handlers, user } = setup();
    await user.type(screen.getByRole("searchbox"), "term{Enter}");
    expect(handlers.onOpenApp).toHaveBeenCalledWith("terminal", undefined);
  });

  test("shows a message when nothing matches", async () => {
    const { user } = setup();
    await user.type(screen.getByRole("searchbox"), "zzzz");
    expect(screen.getByRole("status")).toHaveTextContent(/No apps match/);
  });

  test("shows the recently used apps first, newest first, and hides them while searching", async () => {
    const { user } = setup({ recentIds: ["notes", "shop", "missing-app"] });
    const recent = screen.getByRole("heading", { name: "Recent" }).nextElementSibling;
    expect(Array.from(recent.querySelectorAll("button")).map((b) => b.textContent)).toEqual(["Notes", "Shop"]);

    await user.type(screen.getByRole("searchbox"), "n");
    expect(screen.queryByRole("heading", { name: "Recent" })).not.toBeInTheDocument();
  });

  test("a guest sees 'Guest' and a Log in button, and no logout", async () => {
    const { handlers, user } = setup();
    expect(screen.getByText("Guest")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Log out" })).not.toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: "Log in" })[1]);
    expect(handlers.onOpenApp).toHaveBeenCalledWith("register", "/register/login");
  });

  test("a logged-in user sees the profile, a dashboard link and a working Log out", async () => {
    const { handlers, user } = setup({ user: { fullName: "Ada Lovelace", role: "developer" } });
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
    expect(screen.getByText("developer")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Log out" }));
    expect(handlers.onLogout).toHaveBeenCalled();
    expect(handlers.onClose).toHaveBeenCalled();
  });

  test("the Settings shortcut and the cart quick link open the right app", async () => {
    const { handlers, user } = setup();
    await user.click(screen.getByRole("button", { name: "Settings" }));
    expect(handlers.onOpenApp).toHaveBeenLastCalledWith("settings", undefined);

    await user.click(screen.getByRole("button", { name: "Shopping cart" }));
    expect(handlers.onOpenApp).toHaveBeenLastCalledWith("shop", "/shop/cart");
  });

  test("Escape closes the menu and returns focus to the Start button", async () => {
    const { handlers, startButtonRef, user } = setup();
    await user.keyboard("{Escape}");
    expect(handlers.onClose).toHaveBeenCalled();
    expect(startButtonRef.current).toHaveFocus();
  });

  test("clicking outside closes it, clicking the Start button itself does not (that button toggles)", async () => {
    const { handlers, startButtonRef, user } = setup();
    await user.click(startButtonRef.current);
    expect(handlers.onClose).not.toHaveBeenCalled();

    await user.click(document.body);
    expect(handlers.onClose).toHaveBeenCalled();
  });

  test("ArrowDown / ArrowUp move through the items", async () => {
    const { user } = setup();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: /^Notes\s[A-Z]/ })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: /^Settings\s[A-Z]/ })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("button", { name: /^Notes\s[A-Z]/ })).toHaveFocus();
    await user.keyboard("{ArrowUp}"); // from the first item back to the search box
    expect(screen.getByRole("searchbox")).toHaveFocus();
  });
});
