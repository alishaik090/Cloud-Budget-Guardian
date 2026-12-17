import { createContext, useContext, useMemo, useState, type PropsWithChildren } from "react";
import { authService } from "../services/auth.service";
import type { AuthSession, AuthUser, Credentials, RegistrationInput } from "../types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (credentials: Credentials) => Promise<void>;
  register: (input: RegistrationInput) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function restoreUser(): AuthUser | null {
  try {
    const serialized = window.sessionStorage.getItem("cbg_user");
    const token = window.sessionStorage.getItem("cbg_token");
    if (!serialized || !token) return null;
    const user = JSON.parse(serialized) as AuthUser;
    if (typeof user.id !== "string" || typeof user.email !== "string" || typeof user.name !== "string") {
      window.sessionStorage.removeItem("cbg_user");
      window.sessionStorage.removeItem("cbg_token");
      return null;
    }
    return user;
  } catch {
    window.sessionStorage.removeItem("cbg_user");
    window.sessionStorage.removeItem("cbg_token");
    return null;
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(restoreUser);

  function persistSession(session: AuthSession) {
    window.sessionStorage.setItem("cbg_token", session.token);
    window.sessionStorage.setItem("cbg_user", JSON.stringify(session.user));
    setUser(session.user);
  }

  async function login(credentials: Credentials) {
    persistSession(await authService.login(credentials));
  }

  async function register(input: RegistrationInput) {
    persistSession(await authService.register(input));
  }

  function logout() {
    window.sessionStorage.removeItem("cbg_token");
    window.sessionStorage.removeItem("cbg_user");
    setUser(null);
  }

  const value = useMemo(() => ({ user, isAuthenticated: Boolean(user), login, register, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
