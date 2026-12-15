import { createContext, useContext } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { useActivityStore } from "../store/activityStore.js";

export const AUTH_DEMO_WARNING =
  "Demo only: accounts live in this browser's localStorage and are NOT secure. Do not use a real password.";

const AuthContext = createContext(null);

function makeSafeUser(account) {
  return { fullName: account.fullName, email: account.email, role: account.role, age: account.age };
}

export function AuthProvider({ children }) {
  const [accounts, setAccounts] = useLocalStorage("nebula-accounts", []);
  const [user, setUser] = useLocalStorage("nebula-user", null);
  const list = Array.isArray(accounts) ? accounts : [];

  function register(details) {
    const alreadyExists = list.some((account) => account.email.toLowerCase() === details.email.toLowerCase());
    if (alreadyExists) {
      return { ok: false, message: "An account with this email already exists. Try logging in." };
    }
    setAccounts([...list, details]);
    setUser(makeSafeUser(details));
    useActivityStore.getState().logActivity("Created an account", "account");
    return { ok: true };
  }

  function login(email, password) {
    const found = list.find(
      (account) => account.email.toLowerCase() === email.toLowerCase() && account.password === password
    );
    if (!found) {
      return { ok: false, message: "That email and password do not match any account." };
    }
    setUser(makeSafeUser(found));
    useActivityStore.getState().logActivity("Logged in", "account");
    return { ok: true };
  }

  function logout() {
    setUser(null);
    useActivityStore.getState().logActivity("Logged out", "account");
  }

  return <AuthContext.Provider value={{ user, register, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
