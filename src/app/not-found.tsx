import type { Metadata } from "next";
import Link from "next/link";
import {
  Compass,
  Home,
  Mail,
  SearchX,
  ShoppingBag,
  Sparkles,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Page not found | PixelMart",
  description: "The page you are looking for could not be found.",
};

const helpfulLinks = [
  {
    href: "/recommendations",
    label: "AI Recommendations",
    icon: Sparkles,
  },
  {
    href: "/become-seller",
    label: "Become a seller",
    icon: Store,
  },
  {
    href: "/contact",
    label: "Contact support",
    icon: Mail,
  },
];

export default function NotFound() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-muted/20 px-4 py-12 sm:px-6">
      <Card className="w-full max-w-xl">
        <CardHeader className="text-center">
          <Link
            href="/"
            className="mx-auto inline-flex items-center gap-2 rounded-md font-heading text-base font-semibold tracking-tight text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShoppingBag className="size-4" aria-hidden="true" />
            </span>
            PixelMart
          </Link>
          <p className="mt-2 font-heading text-6xl font-semibold tracking-tight text-primary sm:text-7xl">
            404
          </p>
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <SearchX className="size-6" aria-hidden="true" />
          </div>
          <CardTitle>
            <h1 className="text-2xl sm:text-3xl">
              This page could not be found
            </h1>
          </CardTitle>
          <CardDescription className="mx-auto max-w-md leading-relaxed">
            The page you are looking for may have moved, been removed, or never
            existed. Let us help you get back to something useful.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button render={<Link href="/" />}>
              <Home aria-hidden="true" />
              Back to home
            </Button>
            <Button variant="outline" render={<Link href="/explore" />}>
              <Compass aria-hidden="true" />
              Explore products
            </Button>
          </div>

          <nav
            aria-label="Helpful links"
            className="grid gap-2 border-t pt-4 sm:grid-cols-3"
          >
            {helpfulLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm font-medium text-muted-foreground transition-colors outline-none hover:border-primary/40 hover:bg-accent/50 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </CardContent>
      </Card>
    </main>
  );
}
