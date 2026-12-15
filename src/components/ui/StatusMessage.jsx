import { useOnlineStatus } from "../../hooks/useOnlineStatus.js";


export function LoadingMessage({ text = "Loading..." }) {
  return (
    <div className="status status--loading" role="status">
      <span className="spinner" aria-hidden="true"></span>
      {text}
    </div>
  );
}
export function ErrorMessage({ message, onRetry }) {
  const isOnline = useOnlineStatus();

  return (
    <div className={"status status--error" + (isOnline ? "" : " status--offline")} role="alert">
      {!isOnline && <strong>You are offline</strong>}
      <p>{isOnline ? message : "Check your internet connection. We will let you retry as soon as it is back."}</p>
      {onRetry && (
        <button type="button" className="btn btn--sm" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyMessage({ text, hint, action }) {
  return (
    <div className="status status--empty">
      <p>{text}</p>
      {hint && <p className="hint">{hint}</p>}
      {action}
    </div>
  );
}
