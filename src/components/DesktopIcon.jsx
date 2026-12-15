import AppIcon from "./AppIcon.jsx";

function isTouchScreen() {
  return typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
}

export default function DesktopIcon({ app, onOpen }) {
  function handleClick(e) {
    if (e.detail === 0 || isTouchScreen()) onOpen(app.id);
  }

  return (
    <button
      type="button"
      className="desktop__icon"
      aria-label={"Open " + app.name}
      title={app.description + " (double-click to open)"}
      onClick={handleClick}
      onDoubleClick={() => onOpen(app.id)}
    >
      <AppIcon appId={app.id} size={26} boxed />
      <span className="desktop__icon-label">{app.name}</span>
    </button>
  );
}
