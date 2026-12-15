# Nebula OS (Phase 3)

A browser-based desktop operating system built with **React 18, Vite, React Router 7, Zustand 5, the Context API and plain (Vanilla) CSS**. JavaScript only (no TypeScript), no UI framework.

Phase 3 turns the Phase 2 project into a tested, deployable capstone: a Jest test suite, an error boundary, accessibility work, environment config, deployment configs and a redesigned desktop (Start menu, themes, wallpapers, live clock, system tray, real dashboard). The code favors plain, easy-to-follow React over extra performance machinery.

> **Security notice.** The login/registration is a **frontend demo**. Accounts and passwords are kept in plain text in the browser's `localStorage`, which is **not secure** and is **not production authentication**. Do not type a real password. See [Security](#security).

## Quick start

```bash
npm install
cp .env.example .env     # then put your free OMDb key in VITE_OMDB_KEY (Movies app only)
npm run dev              # http://localhost:5173
```

Get a free OMDb key at https://www.omdbapi.com/apikey.aspx. Everything except the Movies app works without it (Movies shows setup steps instead).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | development server |
| `npm run build` | production build into `dist/` |
| `npm run preview` | serve the production build locally (port 4173) |
| `npm run lint` | ESLint over the whole project |
| `npm test` | run all Jest tests once |
| `npm run test:watch` | Jest in watch mode |
| `npm run test:coverage` | tests + coverage summary in the terminal (thresholds enforced, no files written) |

## Apps

| App | Description |
| --- | --- |
| Notes | add / edit / delete notes, saved in `localStorage`, `Ctrl+S` saves |
| Settings | theme (Dark / Light / System), wallpaper presets + custom colour, clear activity history |
| Terminal | `help`, `date`, `whoami`, `echo`, `open <app>`, `clear` |
| Calculator | basic arithmetic |
| Help | how to use Nebula OS |
| Shop | products from a REST API: search, category, sort, server-side pagination, cart, checkout (demo) |
| Movies | OMDb search with infinite scroll / load more, details, watchlist |
| Register | registration + login forms with validation (demo auth) |
| Dashboard | protected: real usage/shopping/watchlist stats, recent activity, product CRUD, profile |

## Desktop features

- Windows: drag (mouse or arrow keys), minimize (state is kept), maximize/restore, close animation, no duplicate windows, taskbar buttons
- Start menu: app search, recent apps, quick links (cart, settings), user profile, log in / log out
- Taskbar tray: online status, cart badge, theme toggle, live clock and date
- Themes (dark default, light, system) and wallpaper customization, remembered across visits
- Offline banner, toast messages, skeleton loaders, error and empty states with Retry

### Keyboard shortcuts

| Keys | Action |
| --- | --- |
| `Ctrl + Space` | open / close the Start menu |
| `Alt + Tab` or ``Alt + ` `` | switch windows (add `Shift` to go backwards). Many operating systems keep `Alt+Tab` for themselves, so ``Alt+` `` is the reliable one |
| `Escape` | close the Start menu / dialogs / dropdowns |
| `Ctrl + S` | save the note (only while in Notes) |
| Arrow keys | move a focused window (`Shift` = bigger steps) |

No shortcut is a plain letter, and none fire while you type in an input.

## Routes

| Address | Page |
| --- | --- |
| `/shop`, `/shop/cart` | Shop, Cart |
| `/movies` | Movies |
| `/register`, `/register/login` | Register, Login |
| `/dashboard` | Dashboard (protected) |
| anything else | 404 shown inside the window |

The address bar follows the focused window, and opening an address (link, back button, typed URL) opens the window that owns it. Direct visits to nested routes work on the hosts below because of the SPA rewrite rules.

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_OMDB_KEY` | (empty) | your OMDb key |
| `VITE_OMDB_API_URL` | `https://www.omdbapi.com/` | movie API address |
| `VITE_PRODUCTS_API_URL` | `https://dummyjson.com` | product API address |

All access goes through `src/config/env.js`. **Every `VITE_` variable is copied into the public JavaScript bundle**, so anyone can read it in the browser (the OMDb key also shows in the network tab, because OMDb only accepts it as a URL parameter). That is acceptable for a free public key, but **never put a private secret in a `VITE_` variable**. `.env` is git-ignored; if you ever committed one, rotate the key.

## Security

- Demo auth: plain-text passwords in `localStorage`, no server, no hashing, no sessions, no tokens. A real system needs a backend that hashes passwords, issues secure `HttpOnly` cookies or tokens and enforces authorization on every request. `ProtectedRoute` only hides a page in the UI.
- Image URLs from APIs are only used if they are `http(s)` (`src/utils/safeUrl.js`).
- Values read back from `localStorage` (theme, wallpaper) are validated, not trusted.
- Error details are shown only in development; production users see a friendly message.
- Unhandled promise rejections are caught globally and shown as a toast.

## Project structure

```
src/
  App.jsx  AppRoutes.jsx  main.jsx
  apps/        Notes, Settings, Terminal, Calculator, Help
  pages/       Shop, Cart, Movies, Register, Login, Dashboard
  components/  Window, AppWindow, Desktop, Taskbar, StartMenu, ErrorBoundary, ProductManager ...
    ui/        Modal, Dropdown, Tabs, Pagination, Skeleton, StatusMessage, OfflineBanner ...
  hooks/       window manager, shortcuts, form, clock, debounce, online status ...
  store/       Zustand: cart, products, watchlist, activity
  context/     Theme, Toast, Auth
  utils/       pure logic (cart, validators, windows reducer, api, dashboard ...)
  config/      env, app registry, pages, wallpapers
  __tests__/   components, pages, apps, hooks, stores, utils + App integration test
```

## How it works

**Layers**

```
main.jsx ── ErrorBoundary ── BrowserRouter ── Theme / Toast / Auth providers ── App
App.jsx  ── Desktop (icons) · AppWindow × n · StartMenu · Taskbar · OfflineBanner
AppWindow ── Window (frame: drag, controls) ── app component | AppRoutes
```

**State: which tool for what**

| State | Tool |
| --- | --- |
| Theme, wallpaper, toasts, logged-in user | Context API |
| Cart, products, watchlist, activity | Zustand (cart, watchlist and activity are persisted) |
| Form values, dialogs, current page of a list | `useState` / `useForm` |
| Window list | plain functions over an array, in `useState` (`utils/windows.js`) |

**Windows and routing.** Plain functions (`openWindow`, `closeWindow`, `focusWindow`, ...) in `utils/windows.js` guarantee one window per app. `hooks/useWindowManager.js` keeps the address bar and the focused window in sync both ways. A minimized window is only hidden, not unmounted, so its state survives. Each window renders `<AppRoutes path={win.path}/>`, so Shop on `/shop/cart` and Register on `/register` can be open at the same time.

**Performance.** Every page is a plain, statically-imported component — no code splitting, no `React.lazy`, no `memo`/`useCallback`/`useMemo`. The app is small enough that re-renders are cheap, so the code stays simple to read instead. Shop and Movies still debounce typing by 500 ms, since that is about the API, not about React performance.

**Error handling.** One `ErrorBoundary` wraps the whole app: if any app crashes, the user sees a friendly "Reload page" screen instead of a blank page. Error boundaries do not catch async errors, so API calls use `try/catch` with a Retry message, and `App.jsx` shows a toast for unhandled promise rejections. `utils/api.js` is a small `fetch` wrapper that turns a bad response into an error with a status code, plus friendly messages.

**Accessibility.** Semantic landmarks, labelled controls, an `aria-live` announcer for windows, a focus-trapped `Modal`, roving-tabindex `Tabs`, keyboard-operable `Dropdown`, keyboard window moving, `:focus-visible` outlines, `prefers-reduced-motion` support. No automated audit (axe/Lighthouse) was run.

**Styling.** Two plain stylesheets (`index.css` for the desktop, `pages.css` for pages) with CSS custom properties; `<html data-theme="light|dark">` swaps the variables.

## Testing

Jest 29 with `jest-environment-jsdom`, React Testing Library, jest-dom and user-event (Babel compiles the JSX). 44 suites, 373 tests, about 97% statements and 98% lines.

```bash
npm test                          # everything once
npm run test:coverage             # + coverage summary in the terminal
npx jest src/__tests__/pages      # one folder
npx jest -t "adds, subtracts"     # by test name
```

- `src/__tests__/` is split into `utils`, `stores`, `hooks`, `components`, `pages`, `apps` plus `App.test.jsx` (the whole desktop).
- `src/config/env.js` is replaced by `src/__mocks__/env.js` in tests (test key and fake URLs), and `fetch` is faked per test, so no test touches the network.
- `src/test/setupTests.js` adds the jest-dom matchers, browser stubs (`matchMedia`, `IntersectionObserver`, `scrollIntoView`) and clears `localStorage` before every test. `src/test/renderWithProviders.jsx` renders a component inside the providers and a `MemoryRouter`.
- Coverage thresholds (utils 90%, store 90%, hooks 85%, global 80% lines) are in `jest.config.cjs`; `npm run test:coverage` fails if they are missed.
- Limits: jsdom is not a browser, so layout, CSS, real mouse dragging and animations are not verified. `Alt+Tab` is tested with synthetic key events.

## Deployment

The app is a static single-page app. Any static host works if it serves `index.html` for unknown paths and has `VITE_OMDB_KEY` set **at build time**.

```bash
npm ci && npm run lint && npm test && npm run build
npm run preview        # open http://localhost:4173/shop/cart directly
```

- **Vercel:** `vercel.json` has the build command, the `dist` output, the SPA rewrite and cache headers. Import the repo and add `VITE_OMDB_KEY` under Environment Variables.
- **Netlify:** `netlify.toml` has the build, publish and header settings, and `public/_redirects` has the SPA fallback. Add `VITE_OMDB_KEY` in the site settings. Dropping a locally built `dist/` on https://app.netlify.com/drop also works.
- **Check after deploying:** `/shop/cart` and `/dashboard` open directly and after a refresh, Movies search works, and `/abc` shows the in-window 404.
- **Troubleshooting:** a blank page on refresh means the rewrite is missing. "One-time setup" in Movies means the key was missing during the build, so add it and redeploy.

## Verified so far

Lint, all 373 Jest tests, coverage and the production build pass. The app has not been click-tested in a real browser and has not been deployed.
