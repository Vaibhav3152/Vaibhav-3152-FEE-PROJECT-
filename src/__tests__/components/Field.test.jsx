import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Field from "../../components/ui/Field.jsx";

describe("Field", () => {
  test("connects the label to the input", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<Field label="Email" name="email" value="" onChange={onChange} />);

    await user.type(screen.getByLabelText("Email"), "a");
    expect(onChange).toHaveBeenCalled();
  });

  test("shows an error, marks the input invalid and links the message with aria-describedby", () => {
    render(<Field label="Email" name="email" value="" onChange={() => {}} error="Email is required." />);
    const input = screen.getByLabelText("Email");

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Email is required.");
  });

  test("shows a hint when there is no error, and the error wins over the hint", () => {
    const { rerender } = render(<Field label="Pass" name="p" value="" onChange={() => {}} hint="8+ characters" />);
    expect(screen.getByLabelText("Pass")).toHaveAccessibleDescription("8+ characters");

    rerender(<Field label="Pass" name="p" value="" onChange={() => {}} hint="8+ characters" error="Too short" />);
    expect(screen.getByLabelText("Pass")).toHaveAccessibleDescription("Too short");
  });

  test("can render a select with options, a textarea and a checkbox", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(
      <>
        <Field label="Role" as="select" name="role" value="" onChange={onChange} options={[{ value: "dev", label: "Developer" }]} />
        <Field label="Bio" as="textarea" name="bio" value="" onChange={() => {}} />
        <Field label="I agree" type="checkbox" name="agree" checked={false} onChange={onChange} />
      </>
    );

    await user.selectOptions(screen.getByLabelText("Role"), "dev");
    expect(onChange).toHaveBeenCalled();
    expect(screen.getByLabelText("Bio").tagName).toBe("TEXTAREA");
    expect(screen.getByLabelText("I agree")).toHaveAttribute("type", "checkbox");
  });
});
