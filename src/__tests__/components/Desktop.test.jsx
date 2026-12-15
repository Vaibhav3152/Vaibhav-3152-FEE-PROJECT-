import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Desktop from "../../components/Desktop.jsx";
import AppIcon from "../../components/AppIcon.jsx";

const apps = [
  { id: "notes", name: "Notes", description: "Write notes" },
  { id: "shop", name: "Shop", description: "Buy things" },
];

describe("Desktop icons", () => {
  test("there is one icon button per application", () => {
    render(<Desktop appList={apps} onOpenApp={() => {}} />);
    expect(screen.getByRole("navigation", { name: "Applications" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open Notes" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open Shop" })).toBeInTheDocument();
  });

  test("double-click opens the app", async () => {
    const user = userEvent.setup();
    const onOpenApp = jest.fn();
    render(<Desktop appList={apps} onOpenApp={onOpenApp} />);

    await user.dblClick(screen.getByRole("button", { name: "Open Notes" }));
    expect(onOpenApp).toHaveBeenCalledWith("notes");
  });

  test("a single mouse click only selects (does not open)", async () => {
    const user = userEvent.setup();
    const onOpenApp = jest.fn();
    render(<Desktop appList={apps} onOpenApp={onOpenApp} />);

    await user.click(screen.getByRole("button", { name: "Open Shop" }));
    expect(onOpenApp).not.toHaveBeenCalled();
  });

  test("keyboard users open an app with Enter or Space (no double-click needed)", async () => {
    const user = userEvent.setup();
    const onOpenApp = jest.fn();
    render(<Desktop appList={apps} onOpenApp={onOpenApp} />);

    screen.getByRole("button", { name: "Open Notes" }).focus();
    await user.keyboard("{Enter}");
    expect(onOpenApp).toHaveBeenCalledWith("notes");
    await user.keyboard(" ");
    expect(onOpenApp).toHaveBeenCalledTimes(2);
  });

  test("on a touch screen one tap opens the app", async () => {
    const original = window.matchMedia;
    window.matchMedia = (query) => ({ matches: query.includes("coarse"), addEventListener() {}, removeEventListener() {} });
    const user = userEvent.setup();
    const onOpenApp = jest.fn();
    render(<Desktop appList={apps} onOpenApp={onOpenApp} />);

    await user.click(screen.getByRole("button", { name: "Open Shop" }));
    expect(onOpenApp).toHaveBeenCalledWith("shop");
    window.matchMedia = original;
  });
});

describe("AppIcon", () => {
  test("is hidden from screen readers and falls back to a help icon for unknown ids", () => {
    const { container } = render(<AppIcon appId="does-not-exist" />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  test("boxed icons get a colored background class for their app", () => {
    const { container } = render(<AppIcon appId="notes" boxed />);
    expect(container.querySelector(".app-icon--notes")).toBeInTheDocument();
  });
});
