import { ShoppingBag } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

export default function RootLoading() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-background px-4 py-10 text-center">
      <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <ShoppingBag className="size-6" aria-hidden="true" />
      </span>
      <div className="flex flex-col items-center gap-1.5">
        <p className="font-heading text-lg font-semibold tracking-tight text-foreground">
          PixelMart
        </p>
        <p
          className="flex items-center gap-2 text-sm text-muted-foreground"
          role="status"
          aria-live="polite"
        >
          <Spinner className="size-4 text-primary" aria-hidden="true" />
          Loading...
        </p>
      </div>
    </div>
  );
}
