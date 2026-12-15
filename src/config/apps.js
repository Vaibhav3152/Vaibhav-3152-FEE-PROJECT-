import NotesApp from "../apps/NotesApp.jsx";
import SettingsApp from "../apps/SettingsApp.jsx";
import TerminalApp from "../apps/TerminalApp.jsx";
import CalculatorApp from "../apps/CalculatorApp.jsx";
import HelpApp from "../apps/HelpApp.jsx";

export const appList = [
  { id: "notes", name: "Notes", description: "Write and save notes", width: 440, height: 480, component: NotesApp },
  { id: "settings", name: "Settings", description: "Theme and wallpaper", width: 420, height: 500, component: SettingsApp },
  { id: "terminal", name: "Terminal", description: "A small command line", width: 520, height: 380, component: TerminalApp },
  { id: "calculator", name: "Calculator", description: "Basic calculations", width: 290, height: 430, component: CalculatorApp },
  { id: "help", name: "Help", description: "How to use Nebula OS", width: 420, height: 470, component: HelpApp },
  { id: "shop", name: "Shop", description: "Browse products and use the cart", width: 720, height: 520, route: "/shop" },
  { id: "movies", name: "Movies", description: "Search movies (OMDb)", width: 720, height: 520, route: "/movies" },
  { id: "register", name: "Register", description: "Create an account or log in", width: 480, height: 560, route: "/register" },
  { id: "dashboard", name: "Dashboard", description: "Your stats and products", width: 760, height: 560, route: "/dashboard" },
];

export function findApp(id) {
  return appList.find((app) => app.id === id);
}

export function searchApps(apps, text) {
  const query = text.trim().toLowerCase();
  if (query === "") return apps;
  return apps.filter((app) => app.name.toLowerCase().includes(query) || app.description.toLowerCase().includes(query));
}
