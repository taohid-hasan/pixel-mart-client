"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/toast";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { Logo } from "@/components/layout/logo";
import { authClient } from "@/lib/auth-client";
import {
  buildAuthHref,
  getPostAuthPath,
  getSafeRedirect,
} from "@/lib/auth-redirect";
import { isValidEmail } from "@/lib/auth-validation";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect") ?? searchParams.get("next");
  const expired = searchParams.get("expired") === "1";
  const expiredShownRef = useRef(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (expired && !expiredShownRef.current) {
      expiredShownRef.current = true;
      toast.add({
        title: "Session expired",
        description: "Your session has expired. Please log in again.",
        type: "error",
      });
    }
  }, [expired]);

  const safeRedirect = getSafeRedirect(redirectParam);
  const googleCallback = `/auth/callback${
    safeRedirect ? `?redirect=${encodeURIComponent(safeRedirect)}` : ""
  }`;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isValidEmail(email)) {
      toast.add({
        title: "Invalid email",
        description: "Please enter a valid email address.",
        type: "error",
      });
      return;
    }
    if (!password) {
      toast.add({
        title: "Password required",
        description: "Please enter your password.",
        type: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        toast.add({
          title: "Login failed",
          description: error.message ?? "Invalid email or password.",
          type: "error",
        });
        return;
      }

      let role = (data?.user as { role?: string } | undefined)?.role;
      if (!role) {
        const session = await authClient.getSession();
        role = (session.data?.user as { role?: string } | undefined)?.role;
      }

      const destination = getPostAuthPath(redirectParam, { role });
      toast.add({
        title: "Welcome back!",
        description: "You are now logged in.",
        type: "success",
      });
      router.push(destination);
      router.refresh();
    } catch {
      toast.add({
        title: "Login failed",
        description: "Something went wrong. Please try again.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <Logo className="mx-auto" />
      <Card>
        <CardHeader className="text-center">
          <CardTitle>
            <h1 className="text-2xl">Welcome back</h1>
          </CardTitle>
          <CardDescription>
            Sign in to your PixelMart account to continue.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <GoogleAuthButton callbackURL={googleCallback} />

          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-xs uppercase text-muted-foreground">
              or
            </span>
            <Separator className="flex-1" />
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-2">
              <Label htmlFor="login-email">Email</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="login-password">Password</Label>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={submitting}
                  className="pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              <LogIn aria-hidden="true" />
              {submitting ? "Signing in..." : "Login"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href={buildAuthHref("/register", redirectParam)}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Register
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Page() {
  return (
    <div className="px-4 py-12 sm:px-6">
      <Suspense
        fallback={
          <p className="text-center text-sm text-muted-foreground">Loading...</p>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
