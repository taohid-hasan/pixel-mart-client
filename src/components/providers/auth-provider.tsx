"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";
import { getDashboardPath, getProfilePath } from "@/lib/auth-redirect";
import type { AuthUser } from "@/lib/auth-user";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  ready: boolean;
  logout: () => Promise<void>;
  refetch: () => Promise<void>;
}

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/seller",
  "/admin",
  "/profile",
  "/orders",
  "/cart",
  "/checkout",
];

function isProtectedPath(pathname: string) {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const loggingOutRef = React.useRef(false);

  const user = React.useMemo<AuthUser | null>(() => {
    if (!session?.user) return null;
    const u = session.user as typeof session.user & { role?: string };
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      avatar: u.image ?? undefined,
      image: u.image ?? undefined,
    };
  }, [session]);

  // If a session expires (or is revoked) while the user is on a private page,
  // send them to login and flag the expired state.
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const pathname = window.location.pathname;
    if (!isProtectedPath(pathname)) {
      loggingOutRef.current = false;
      return;
    }
    if (user) {
      loggingOutRef.current = false;
      return;
    }
    if (isPending || loggingOutRef.current) return;

    const redirect = encodeURIComponent(pathname);
    router.replace(`/login?redirect=${redirect}&expired=1`);
  }, [isPending, user, router]);

  const logout = React.useCallback(async () => {
    loggingOutRef.current = true;
    try {
      const { error } = await authClient.signOut();
      if (error) {
        loggingOutRef.current = false;
        toast.add({
          title: "Logout failed",
          description: error.message ?? "Please try again.",
          type: "error",
        });
        return;
      }
      toast.add({
        title: "Logged out",
        description: "You have been signed out.",
        type: "success",
      });
      router.push("/");
      router.refresh();
    } catch {
      loggingOutRef.current = false;
      toast.add({
        title: "Logout failed",
        description: "Something went wrong. Please try again.",
        type: "error",
      });
    }
  }, [router]);

  const refreshSession = React.useCallback(async () => {
    await refetch();
  }, [refetch]);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      ready: !isPending,
      logout,
      refetch: refreshSession,
    }),
    [user, isPending, logout, refreshSession],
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

export { getDashboardPath, getProfilePath };
