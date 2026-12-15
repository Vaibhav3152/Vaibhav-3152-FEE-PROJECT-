import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Modal from "../../components/ui/Modal.jsx";

function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>Open it</button>
      <Modal title="My dialog" isOpen={open} onClose={() => setOpen(false)}>
        <input aria-label="first" />
        <button type="button">last button</button>
      </Modal>
    </>
  );
}

describe("Modal", () => {
  test("renders nothing while closed", () => {
    render(<Modal title="Hidden" isOpen={false} onClose={() => {}}>content</Modal>);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  test("opens with an accessible name and moves focus into the dialog", async () => {
    const user = userEvent.setup();
    render(<Demo />);

    await user.click(screen.getByRole("button", { name: "Open it" }));

    const dialog = screen.getByRole("dialog", { name: "My dialog" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveFocus();
  });

  test("closes with the X button and gives focus back to the button that opened it", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    const opener = screen.getByRole("button", { name: "Open it" });

    await user.click(opener);
    await user.click(screen.getByRole("button", { name: "Close dialog" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  test("closes with the Escape key", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("button", { name: "Open it" }));

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  test("closes when the dark background is clicked, but not when the dialog itself is clicked", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("button", { name: "Open it" }));

    await user.click(screen.getByRole("dialog"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.click(screen.getByRole("dialog").parentElement);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  test("Tab stays inside the dialog (focus trap), in both directions", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("button", { name: "Open it" }));

    const close = screen.getByRole("button", { name: "Close dialog" });
    const last = screen.getByRole("button", { name: "last button" });

    last.focus();
    await user.tab(); // from the last element it wraps to the first
    expect(close).toHaveFocus();

    await user.tab({ shift: true }); // and backwards it wraps to the last
    expect(last).toHaveFocus();
  });
});
