import DesktopIcon from "./DesktopIcon.jsx";

export default function Desktop({ appList, onOpenApp }) {
  return (
    <nav className="desktop__icons" aria-label="Applications">
      {appList.map((app) => (
        <DesktopIcon key={app.id} app={app} onOpen={onOpenApp} />
      ))}
    </nav>
  );
}
