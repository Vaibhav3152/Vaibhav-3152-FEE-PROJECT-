import { createContext, useContext, useState, useRef } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  function removeToast(id) {
    setToasts((old) => old.filter((toast) => toast.id !== id));
  }

  function showToast(message, type = "info") {
    const id = nextId.current++;
    setToasts((old) => [...old, { id, message, type }]);
    setTimeout(() => removeToast(id), 3500);
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div className="toast-stack" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={"toast toast--" + toast.type}>
            <span>{toast.message}</span>
            <button
              type="button"
              className="toast__close"
              aria-label="Dismiss notification"
              onClick={() => removeToast(toast.id)}
            >
              &#10005;
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
