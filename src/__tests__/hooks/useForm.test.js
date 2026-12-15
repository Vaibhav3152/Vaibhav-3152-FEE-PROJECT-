import { renderHook, act } from "@testing-library/react";
import { useForm } from "../../hooks/useForm.js";

const validate = (values) => {
  const errors = {};
  if (values.name === "") errors.name = "Name is required.";
  if (!values.agree) errors.agree = "Please agree.";
  return errors;
};

const change = (name, value, type = "text") => ({ target: { name, value, type, checked: value } });

function setup() {
  return renderHook(() => useForm({ name: "", agree: false }, validate));
}

describe("useForm", () => {
  test("starts with the initial values and no visible errors", () => {
    const { result } = setup();
    expect(result.current.values).toEqual({ name: "", agree: false });
    expect(result.current.getError("name")).toBe("");
    expect(result.current.isValid).toBe(false); // but the form is not valid yet
  });

  test("handleChange updates text fields and checkboxes", () => {
    const { result } = setup();
    act(() => result.current.handleChange(change("name", "Ada")));
    act(() => result.current.handleChange(change("agree", true, "checkbox")));
    expect(result.current.values).toEqual({ name: "Ada", agree: true });
    expect(result.current.isValid).toBe(true);
  });

  test("two changes in the same moment both survive (no stale state)", () => {
    const { result } = setup();
    act(() => {
      result.current.handleChange(change("name", "Ada"));
      result.current.handleChange(change("agree", true, "checkbox"));
    });
    expect(result.current.values).toEqual({ name: "Ada", agree: true });
  });

  test("an error only shows after the field was left (blur)", () => {
    const { result } = setup();
    expect(result.current.getError("name")).toBe("");
    act(() => result.current.handleBlur({ target: { name: "name" } }));
    expect(result.current.getError("name")).toBe("Name is required.");
    expect(result.current.getError("agree")).toBe(""); // other fields are still untouched
  });

  test("submitting an invalid form shows every error and does not call the handler", () => {
    const { result } = setup();
    const onValid = jest.fn();
    const preventDefault = jest.fn();

    act(() => result.current.handleSubmit(onValid)({ preventDefault }));

    expect(preventDefault).toHaveBeenCalled();
    expect(onValid).not.toHaveBeenCalled();
    expect(result.current.getError("name")).toBe("Name is required.");
    expect(result.current.getError("agree")).toBe("Please agree.");
  });

  test("submitting a valid form calls the handler with the values", () => {
    const { result } = setup();
    act(() => {
      result.current.handleChange(change("name", "Ada"));
      result.current.handleChange(change("agree", true, "checkbox"));
    });
    const onValid = jest.fn();
    act(() => result.current.handleSubmit(onValid)({ preventDefault: () => {} }));
    expect(onValid).toHaveBeenCalledWith({ name: "Ada", agree: true });
  });

  test("reset brings back the start values and hides the errors", () => {
    const { result } = setup();
    act(() => {
      result.current.handleChange(change("name", "Ada"));
      result.current.handleSubmit(() => {})({ preventDefault: () => {} });
    });
    act(() => result.current.reset());
    expect(result.current.values).toEqual({ name: "", agree: false });
    expect(result.current.getError("name")).toBe("");
  });

  test("fieldProps gives a <Field> everything it needs", () => {
    const { result } = setup();
    const props = result.current.fieldProps("name");
    expect(props).toMatchObject({ name: "name", value: "", error: "" });
    expect(typeof props.onChange).toBe("function");
    expect(typeof props.onBlur).toBe("function");
  });
});
