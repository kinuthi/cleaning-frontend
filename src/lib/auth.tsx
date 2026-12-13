"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "./api";
import type { RegisterInput, Role, User } from "./types";

const TOKEN_KEY = "mcc_token";

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  /** Replace the cached user after a profile update. */
  setUser: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

function readToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function writeToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage unavailable (private mode) */
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = readToken();
    (saved ? api<{ user: User }>("/auth/me", { token: saved }) : Promise.resolve(null))
      .then((res) => {
        if (!res) return;
        setToken(saved);
        setUser(res.user);
      })
      .catch(() => writeToken(null))
      .finally(() => setLoading(false));
  }, []);

  const handleAuth = useCallback(({ token, user }: { token: string; user: User }) => {
    writeToken(token);
    setToken(token);
    setUser(user);
    return user;
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      token,
      loading,
      login: (email, password) =>
        api<{ token: string; user: User }>("/auth/login", { method: "POST", body: { email, password } }).then(handleAuth),
      register: (input) =>
        api<{ token: string; user: User }>("/auth/register", { method: "POST", body: input }).then(handleAuth),
      setUser,
      logout: () => {
        writeToken(null);
        setToken(null);
        setUser(null);
      },
    }),
    [user, token, loading, handleAuth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

/** Where each role lands after logging in or signing up. */
export function homeFor(role: Role) {
  return role === "ADMIN" ? "/admin" : role === "VENDOR" ? "/owner" : "/account";
}
