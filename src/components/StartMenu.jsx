import { useEffect, useRef, useState } from "react";
import AppIcon from "./AppIcon.jsx";
import { searchApps } from "../config/apps.js";

export default function StartMenu({ apps, recentIds, user, onOpenApp, onLogout, onClose, startButtonRef }) {
  const [query, setQuery] = useState("");
  const menuRef = useRef(null);
  const searchRef = useRef(null);

  const results = searchApps(apps, query);
  const recentApps = recentIds.map((id) => apps.find((app) => app.id === id)).filter(Boolean);

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleOutside(e) {
      const onMenu = menuRef.current && menuRef.current.contains(e.target);
      const onStart = startButtonRef?.current && startButtonRef.current.contains(e.target);
      if (!onMenu && !onStart) onClose();
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [onClose, startButtonRef]);

  function launch(appId, path) {
    onOpenApp(appId, path);
    onClose();
  }

  function handleKeyDown(e) {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      startButtonRef?.current?.focus();
      return;
    }

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const items = Array.from(menuRef.current.querySelectorAll("[data-start-item]"));
      const index = items.indexOf(document.activeElement);
      if (e.key === "ArrowUp") {
        if (index <= 0) searchRef.current?.focus(); 
        else items[index - 1].focus();
      } else if (items.length > 0) {
        items[(index + 1) % items.length].focus(); 
      }
    }
  }

  function handleSearchKeyDown(e) {
    if (e.key === "Enter" && results.length > 0) {
      e.preventDefault();
      launch(results[0].id);
    }
  }

  const isSearching = query.trim() !== "";

  return (
    <div id="start-menu" className="start-menu" role="dialog" aria-label="Start menu" ref={menuRef} onKeyDown={handleKeyDown}>
      <div className="start-menu__search">
        <input
          ref={searchRef}
          type="search"
          className="input"
          placeholder="Search apps..."
          aria-label="Search apps"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleSearchKeyDown}
        />
      </div>

      <div className="start-menu__scroll">
        {!isSearching && recentApps.length > 0 && (
          <section aria-labelledby="start-recent">
            <h3 id="start-recent" className="start-menu__heading">
              Recent
            </h3>
            <ul className="start-menu__recent">
              {recentApps.map((app) => (
                <li key={app.id}>
                  <button type="button" data-start-item className="start-tile" onClick={() => launch(app.id)}>
                    <AppIcon appId={app.id} size={20} boxed />
                    <span>{app.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="start-apps">
          <h3 id="start-apps" className="start-menu__heading">
            {isSearching ? "Search results" : "All apps"}
          </h3>
          {results.length === 0 ? (
            <p className="hint start-menu__empty" role="status">
              No apps match &ldquo;{query.trim()}&rdquo;.
            </p>
          ) : (
            <ul className="start-menu__list">
              {results.map((app) => (
                <li key={app.id}>
                  <button type="button" data-start-item className="start-item" onClick={() => launch(app.id)}>
                    <AppIcon appId={app.id} size={20} boxed />
                    <span className="start-item__text">
                      <strong>{app.name}</strong>
                      <span className="hint">{app.description}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {!isSearching && (
          <section aria-labelledby="start-links">
            <h3 id="start-links" className="start-menu__heading">
              Quick links
            </h3>
            <ul className="start-menu__links">
              <li>
                <button type="button" data-start-item className="chip" onClick={() => launch("shop", "/shop/cart")}>
                  Shopping cart
                </button>
              </li>
              <li>
                <button type="button" data-start-item className="chip" onClick={() => launch("movies")}>
                  Movie watchlist
                </button>
              </li>
              {user ? (
                <li>
                  <button type="button" data-start-item className="chip" onClick={() => launch("dashboard")}>
                    My dashboard
                  </button>
                </li>
              ) : (
                <li>
                  <button type="button" data-start-item className="chip" onClick={() => launch("register", "/register/login")}>
                    Log in
                  </button>
                </li>
              )}
            </ul>
          </section>
        )}
      </div>

      <footer className="start-menu__footer">
        <div className="start-profile">
          <span className="start-profile__avatar" aria-hidden="true">
            {user ? user.fullName.charAt(0).toUpperCase() : "G"}
          </span>
          <span className="start-profile__text">
            <strong>{user ? user.fullName : "Guest"}</strong>
            <span className="hint">{user ? user.role : "Not logged in"}</span>
          </span>
        </div>
        <div className="row">
          <button type="button" data-start-item className="btn btn--sm" onClick={() => launch("settings")}>
            Settings
          </button>
          {user ? (
            <button
              type="button"
              data-start-item
              className="btn btn--sm btn--danger"
              onClick={() => {
                onLogout();
                onClose();
              }}
            >
              Log out
            </button>
          ) : (
            <button
              type="button"
              data-start-item
              className="btn btn--sm btn--primary"
              onClick={() => launch("register", "/register/login")}
            >
              Log in
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
