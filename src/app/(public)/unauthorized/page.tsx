"use client";

import Link from "next/link";
import { Home, LayoutDashboard, LogIn, ShieldAlert } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDashboardPath, useAuth } from "@/components/providers/auth-provider";

export default function UnauthorizedPage() {
  const { user, ready } = useAuth();

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col justify-center gap-6 px-4 py-20 sm:px-6">
      <Logo className="mx-auto" />
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ShieldAlert className="size-6" aria-hidden="true" />
          </div>
          <CardTitle>
            <h1 className="text-2xl">Access denied</h1>
          </CardTitle>
          <CardDescription>
            {ready && user
              ? "You don't have permission to view this page with your current role."
              : "You need to be signed in with the right account to view this page."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            render={
              <Link href={user ? getDashboardPath(user) : "/login"} />
            }
          >
            {user ? (
              <>
                <LayoutDashboard aria-hidden="true" />
                Go to Dashboard
              </>
            ) : (
              <>
                <LogIn aria-hidden="true" />
                Login
              </>
            )}
          </Button>
          <Button variant="outline" render={<Link href="/" />}>
            <Home aria-hidden="true" />
            Back to Home
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
