"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";

export function GoogleAuthButton({
  label = "Continue with Google",
  callbackURL,
}: {
  label?: string;
  callbackURL: string;
}) {
  const [loading, setLoading] = useState(false);

  async function handleGoogle() {
    setLoading(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
        errorCallbackURL: "/login",
      });
      if (error) {
        toast.add({
          title: "Google sign-in failed",
          description: error.message ?? "Please try again.",
          type: "error",
        });
        setLoading(false);
      }
    } catch {
      toast.add({
        title: "Google sign-in failed",
        description: "Something went wrong. Please try again.",
        type: "error",
      });
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      onClick={handleGoogle}
      disabled={loading}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="var(--google-blue)"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
        />
        <path
          fill="var(--google-green)"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
        />
        <path
          fill="var(--google-yellow)"
          d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.43.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.42 3.46 1.18 4.94l3.66-2.84z"
        />
        <path
          fill="var(--google-red)"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
        />
      </svg>
      {loading ? "Redirecting..." : label}
    </Button>
  );
}
