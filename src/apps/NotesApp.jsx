import { useId, useRef, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { useToast } from "../context/ToastContext.jsx";
import { useActivityStore } from "../store/activityStore.js";
import { validateNote } from "../utils/validators.js";
import { EmptyMessage } from "../components/ui/StatusMessage.jsx";

const uid = () => Math.random().toString(36).slice(2, 9);

export default function NotesApp() {
  const [notes, setNotes] = useLocalStorage("notes", []);
  const { showToast } = useToast();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const formRef = useRef(null);
  const titleId = useId();
  const bodyId = useId();
  const errorId = useId();

  const resetForm = () => {
    setTitle("");
    setBody("");
    setEditingId(null);
    setError("");
  };

  const saveNote = (e) => {
    e.preventDefault();

    const problem = validateNote({ title, body });
    if (problem) {
      setError(problem);
      return;
    }

    if (editingId) {
      setNotes(notes.map((note) => (note.id === editingId ? { ...note, title, body } : note)));
    } else {
      setNotes([{ id: uid(), title, body }, ...notes]);
    }

    useActivityStore.getState().logActivity((editingId ? "Updated" : "Saved") + ' note "' + title.trim() + '"', "note");
    showToast("Note saved", "success");
    resetForm();
  };

  const editNote = (note) => {
    setEditingId(note.id);
    setTitle(note.title);
    setBody(note.body);
    setError("");
  };

  const deleteNote = (id) => {
    setNotes(notes.filter((note) => note.id !== id));

    if (editingId === id) {
      resetForm();
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  return (
    <div className="app" onKeyDown={handleKeyDown}>
      <div className="app__toolbar">
        <span className="hint">Saved to localStorage &middot; Ctrl+S saves</span>
        <span className="hint toolbar__push">{notes.length} {notes.length === 1 ? "note" : "notes"}</span>
      </div>

      <div className="app__main scroll">
        <section aria-label="Notes">
          <form className="form-grid" onSubmit={saveNote} ref={formRef} noValidate>
            {error && (
              <div id={errorId} className="form-alert" role="alert">
                {error}
              </div>
            )}

            <div className="field">
              <label htmlFor={titleId}>Title</label>
              <input
                id={titleId}
                className="input"
                value={title}
                aria-describedby={error ? errorId : undefined}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor={bodyId}>Note</label>
              <textarea id={bodyId} className="textarea" value={body} onChange={(e) => setBody(e.target.value)} />
              <span className="hint">{body.length} / 2000 characters</span>
            </div>

            <div className="row">
              <button type="submit" className="btn btn--primary">
                {editingId ? "Save changes" : "Add note"}
              </button>

              {editingId && (
                <button type="button" className="btn" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          {notes.length === 0 ? (
            <EmptyMessage text="No notes yet — write your first one above." />
          ) : (
            <ul className="list">
              {notes.map((note) => (
                <li key={note.id} className="list__row">
                  <div className="list__grow">
                    <p className="list__title">{note.title}</p>
                    {note.body && <p className="list__body">{note.body}</p>}
                  </div>

                  <div className="row">
                    <button type="button" className="btn btn--sm" aria-label={"Edit note " + note.title} onClick={() => editNote(note)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn--sm btn--danger" aria-label={"Delete note " + note.title} onClick={() => deleteNote(note.id)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
