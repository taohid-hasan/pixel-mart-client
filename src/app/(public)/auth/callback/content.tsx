"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import { getPostAuthPath } from "@/lib/auth-redirect";

export function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = authClient.useSession();
  const handledRef = useRef(false);

  const redirectParam = searchParams.get("redirect") ?? searchParams.get("next");

  useEffect(() => {
    if (isPending || handledRef.current) return;
    handledRef.current = true;

    if (session?.user) {
      const role = (session.user as { role?: string }).role;
      const destination = getPostAuthPath(redirectParam, { role });
      toast.add({
        title: "Signed in",
        description: "Welcome to PixelMart!",
        type: "success",
      });
      router.replace(destination);
      router.refresh();
    }
  }, [isPending, session, redirectParam, router]);

  if (!isPending && !session) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 py-16 text-center">
        <Logo />
        <h1>Sign-in not completed</h1>
        <p className="text-sm text-muted-foreground">
          We could not verify your session. Please try signing in again.
        </p>
        <Button render={<a href="/login" />}>Back to Login</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 py-24 text-center">
      <Logo />
      <Spinner className="size-6" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">
        Completing sign-in, please wait...
      </p>
    </div>
  );
}
