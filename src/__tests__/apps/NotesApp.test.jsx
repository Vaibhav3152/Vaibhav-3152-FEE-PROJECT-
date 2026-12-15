import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import NotesApp from "../../apps/NotesApp.jsx";
import { useActivityStore } from "../../store/activityStore.js";
import { renderWithProviders } from "../../test/renderWithProviders.jsx";

const savedNotes = () => JSON.parse(window.localStorage.getItem("notes") ?? "[]");

beforeEach(() => useActivityStore.getState().clearActivity());

describe("NotesApp", () => {
  test("starts empty with a friendly message", () => {
    renderWithProviders(<NotesApp />);
    expect(screen.getByText(/No notes yet/)).toBeInTheDocument();
    expect(screen.getByText("0 notes")).toBeInTheDocument();
  });

  test("adding a note shows it, clears the form and saves it to localStorage", async () => {
    const user = userEvent.setup();
    renderWithProviders(<NotesApp />);

    await user.type(screen.getByLabelText("Title"), "Shopping");
    await user.type(screen.getByLabelText("Note"), "Milk and eggs");
    await user.click(screen.getByRole("button", { name: "Add note" }));

    expect(screen.getByText("Shopping")).toBeInTheDocument();
    expect(screen.getByText("Milk and eggs")).toBeInTheDocument();
    expect(screen.getByLabelText("Title")).toHaveValue("");
    expect(screen.getByText("1 note")).toBeInTheDocument();
    expect(savedNotes()).toEqual([expect.objectContaining({ title: "Shopping", body: "Milk and eggs" })]);
    expect(useActivityStore.getState().activity[0].text).toBe('Saved note "Shopping"');
  });

  test("PERSISTENCE: notes are still there after the app is closed and opened again", async () => {
    const user = userEvent.setup();
    const first = renderWithProviders(<NotesApp />);
    await user.type(screen.getByLabelText("Title"), "Keep me");
    await user.click(screen.getByRole("button", { name: "Add note" }));
    first.unmount();

    renderWithProviders(<NotesApp />); // a brand new mount, like a page refresh
    expect(screen.getByText("Keep me")).toBeInTheDocument();
  });

  test("a note without a title is refused with an accessible error", async () => {
    const user = userEvent.setup();
    renderWithProviders(<NotesApp />);
    await user.click(screen.getByRole("button", { name: "Add note" }));

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Please add a title before saving.");
    expect(screen.getByLabelText("Title")).toHaveAttribute("aria-describedby", alert.id);
    expect(savedNotes()).toEqual([]);
  });

  test("a title over 60 characters is refused", async () => {
    const user = userEvent.setup();
    renderWithProviders(<NotesApp />);
    await user.type(screen.getByLabelText("Title"), "x".repeat(61));
    await user.click(screen.getByRole("button", { name: "Add note" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Keep titles under 60 characters.");
  });

  test("Edit loads the note into the form; saving changes the same note; Cancel leaves it alone", async () => {
    const user = userEvent.setup();
    renderWithProviders(<NotesApp />);
    await user.type(screen.getByLabelText("Title"), "Old");
    await user.click(screen.getByRole("button", { name: "Add note" }));

    await user.click(screen.getByRole("button", { name: "Edit note Old" }));
    expect(screen.getByLabelText("Title")).toHaveValue("Old");

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByLabelText("Title")).toHaveValue("");

    await user.click(screen.getByRole("button", { name: "Edit note Old" }));
    await user.clear(screen.getByLabelText("Title"));
    await user.type(screen.getByLabelText("Title"), "New");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(screen.queryByText("Old")).not.toBeInTheDocument();
    expect(screen.getByText("New")).toBeInTheDocument();
    expect(savedNotes()).toHaveLength(1);
    expect(useActivityStore.getState().activity[0].text).toBe('Updated note "New"');
  });

  test("Delete removes the note from the screen and from storage", async () => {
    const user = userEvent.setup();
    renderWithProviders(<NotesApp />);
    await user.type(screen.getByLabelText("Title"), "Bye");
    await user.click(screen.getByRole("button", { name: "Add note" }));

    await user.click(screen.getByRole("button", { name: "Delete note Bye" }));
    expect(screen.queryByText("Bye")).not.toBeInTheDocument();
    expect(savedNotes()).toEqual([]);
  });

  test("deleting the note you are editing also clears the form", async () => {
    const user = userEvent.setup();
    renderWithProviders(<NotesApp />);
    await user.type(screen.getByLabelText("Title"), "Temp");
    await user.click(screen.getByRole("button", { name: "Add note" }));
    await user.click(screen.getByRole("button", { name: "Edit note Temp" }));
    await user.click(screen.getByRole("button", { name: "Delete note Temp" }));
    expect(screen.getByLabelText("Title")).toHaveValue("");
    expect(screen.getByRole("button", { name: "Add note" })).toBeInTheDocument();
  });

  test("Ctrl+S saves the note while typing (instead of the browser's save dialog)", async () => {
    const user = userEvent.setup();
    renderWithProviders(<NotesApp />);
    await user.type(screen.getByLabelText("Title"), "Quick");
    await user.keyboard("{Control>}s{/Control}");

    expect(screen.getByText("Quick")).toBeInTheDocument();
    expect(savedNotes()).toHaveLength(1);
  });

  test("the character counter follows the text", async () => {
    const user = userEvent.setup();
    renderWithProviders(<NotesApp />);
    await user.type(screen.getByLabelText("Note"), "hello");
    expect(screen.getByText("5 / 2000 characters")).toBeInTheDocument();
  });
});
