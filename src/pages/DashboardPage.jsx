import { Link } from "react-router-dom";
import { useAuth, AUTH_DEMO_WARNING } from "../context/AuthContext.jsx";
import { useCartStore } from "../store/cartStore.js";
import { useWatchlistStore } from "../store/watchlistStore.js";
import { useActivityStore } from "../store/activityStore.js";
import { appList } from "../config/apps.js";
import { getTotalItems, getTotalPrice, formatPrice } from "../utils/cart.js";
import { getUsageStats, getTotalLaunches, getWatchlistByDecade } from "../utils/dashboard.js";
import { timeAgo } from "../utils/format.js";
import Tabs from "../components/ui/Tabs.jsx";
import BarList from "../components/ui/BarList.jsx";
import { EmptyMessage } from "../components/ui/StatusMessage.jsx";
import ProductManager from "../components/ProductManager.jsx";

function StatCard({ label, value, hint }) {
  return (
    <div className="card stat-card">
      <span className="hint">{label}</span>
      <div className="big">{value}</div>
      {hint && <span className="hint">{hint}</span>}
    </div>
  );
}

function Overview() {
  const items = useCartStore((state) => state.items);
  const movies = useWatchlistStore((state) => state.movies);
  const launches = useActivityStore((state) => state.launches);
  const activity = useActivityStore((state) => state.activity);
  const ordersPlaced = useActivityStore((state) => state.ordersPlaced);
  const totalSpent = useActivityStore((state) => state.totalSpent);

  const usage = getUsageStats(launches, appList);
  const totalLaunches = getTotalLaunches(launches);
  const decades = getWatchlistByDecade(movies);
  const cartItems = getTotalItems(items);
  const cartValue = getTotalPrice(items);

  return (
    <div>
      <div className="card-grid card-grid--stats">
        <StatCard label="Apps opened" value={totalLaunches} hint={usage[0] ? "Most used: " + usage[0].name : "Nothing opened yet"} />
        <StatCard label="Items in cart" value={cartItems} hint={formatPrice(cartValue) + " in the cart"} />
        <StatCard label="Orders placed" value={ordersPlaced} hint={formatPrice(totalSpent) + " spent (demo)"} />
        <StatCard label="Saved movies" value={movies.length} hint={movies.length ? "Newest: " + movies[movies.length - 1].Title : "Watchlist is empty"} />
      </div>

      <div className="dashboard-columns">
        <section className="card" aria-labelledby="usage-title">
          <h3 id="usage-title">App usage</h3>
          <BarList rows={usage.map((row) => ({ label: row.name, count: row.count, percent: row.percent }))} emptyText="Open some apps and their usage appears here." />
        </section>

        <section className="card" aria-labelledby="watch-title">
          <h3 id="watch-title">Watchlist by decade</h3>
          <BarList rows={decades} emptyText="Save a movie in the Movies app to see this chart." />
        </section>
      </div>

      <section className="card" aria-labelledby="activity-title">
        <h3 id="activity-title">Recent activity</h3>
        {activity.length === 0 ? (
          <EmptyMessage text="No activity yet." />
        ) : (
          <ul className="activity-list">
            {activity.slice(0, 8).map((entry) => (
              <li key={entry.id} className="activity-list__row">
                <span className={"activity-dot activity-dot--" + entry.type} aria-hidden="true"></span>
                <span className="activity-list__text">{entry.text}</span>
                <span className="hint">{timeAgo(entry.time)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="hint">These numbers update live when you use the <Link to="/shop">Shop</Link> or <Link to="/movies">Movies</Link> apps.</p>
    </div>
  );
}

function Profile({ user, onLogout }) {
  return (
    <div className="card narrow profile-card">
      <div className="profile-card__head">
        <span className="start-profile__avatar start-profile__avatar--lg" aria-hidden="true">{user.fullName.charAt(0).toUpperCase()}</span>
        <div>
          <strong>{user.fullName}</strong>
          <div className="hint">{user.role}</div>
        </div>
      </div>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Age:</strong> {user.age}</p>
      <p className="demo-notice" role="note">{AUTH_DEMO_WARNING}</p>
      <button type="button" className="btn btn--danger" onClick={onLogout}>Log out</button>
    </div>
  );
}

export default function DashboardPage() {
  const { user, logout } = useAuth();

  const tabs = [
    { id: "overview", label: "Overview", content: <Overview /> },
    { id: "products", label: "Products (CRUD)", content: <ProductManager /> },
    { id: "profile", label: "Profile", content: <Profile user={user} onLogout={logout} /> },
  ];

  return (
    <div>
      <h1>Hello, {user.fullName.split(" ")[0]}</h1>
      <Tabs tabs={tabs} />
    </div>
  );
}
