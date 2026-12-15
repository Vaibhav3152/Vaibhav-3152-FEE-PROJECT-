import { Routes, Route, Link } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { ShopPage, CartPage, MoviesPage, RegisterPage, LoginPage, DashboardPage } from "./config/pages.js";

function NotFound() {
  return (
    <div className="center">
      <h2>404 - page not found</h2>
      <p className="hint">That address does not exist in this app.</p>
      <Link to="/" className="btn">
        Back to the desktop
      </Link>
    </div>
  );
}

export default function AppRoutes({ path }) {
  return (
    <Routes location={path}>
      <Route path="/shop" element={<ShopPage />} />
      <Route path="/shop/cart" element={<CartPage />} />
      <Route path="/movies" element={<MoviesPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/register/login" element={<LoginPage />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
