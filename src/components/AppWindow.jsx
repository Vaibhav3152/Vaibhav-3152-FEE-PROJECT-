import Window from "./Window.jsx";
import AppRoutes from "../AppRoutes.jsx";

export default function AppWindow({ win, app, isFocused, openAppByName, onClose, onMinimize, onMaximize, onFocus, onMove }) {
  const Content = app.component;

  return (
    <Window win={win} isFocused={isFocused} onClose={onClose} onMinimize={onMinimize} onMaximize={onMaximize} onFocus={onFocus} onMove={onMove}>
      {app.route ? (
        <div className="app">
          <div className="app__main scroll">
            <AppRoutes path={win.path} />
          </div>
        </div>
      ) : (
        <Content onOpenApp={openAppByName} />
      )}
    </Window>
  );
}
