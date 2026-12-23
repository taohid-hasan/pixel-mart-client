import { Suspense } from "react";
import { AuthCallbackContent } from "./content";

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm text-muted-foreground">
          Completing sign-in...
        </div>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}
