"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";

export type UserRole = "customer" | "seller" | "admin" | (string & {});

export interface AuthUser {
  id?: string;
  name: string;
  email: string;
  role?: UserRole;
  avatar?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  ready: boolean;
  login: (user: AuthUser, token?: string) => void;
  logout: () => void;
  updateUser: (patch: Partial<AuthUser>) => void;
}

const USER_KEY = "pixelmart_user";
const TOKEN_KEY = "pixelmart_token";

const AuthContext = React.createContext<AuthContextValue | null>(null);

function readStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getDashboardPath(user: AuthUser | null): string {
  switch ((user?.role ?? "").toLowerCase()) {
    case "admin":
      return "/admin";
    case "seller":
      return "/seller";
    default:
      return "/dashboard";
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    setUser(readStoredUser());
    setReady(true);

    const onStorage = (event: StorageEvent) => {
      if (event.key === USER_KEY || event.key === null) {
        setUser(readStoredUser());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const login = React.useCallback((nextUser: AuthUser, token?: string) => {
    setUser(nextUser);
    try {
      window.localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      if (token) window.localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // Storage may be unavailable in private mode; keep in-memory session.
    }
  }, []);

  const logout = React.useCallback(() => {
    setUser(null);
    try {
      window.localStorage.removeItem(USER_KEY);
      window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      // Ignore storage errors.
    }
    toast.add({ title: "Logged out", description: "You have been signed out." });
    router.push("/");
  }, [router]);

  const updateUser = React.useCallback((patch: Partial<AuthUser>) => {
    setUser((current) => {
      if (!current) return current;
      const next = { ...current, ...patch };
      try {
        window.localStorage.setItem(USER_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      ready,
      login,
      logout,
      updateUser,
    }),
    [user, ready, login, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
