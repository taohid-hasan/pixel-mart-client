import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Compass,
  Download,
  ShieldCheck,
  ShoppingCart,
  Star,
  Users,
} from "lucide-react";
import { HoverLift } from "@/components/motion/hover-lift";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const reasons = [
  {
    title: "Curated quality",
    description:
      "Every product is reviewed by our team before it goes live, so the catalog stays useful and trustworthy.",
    icon: BadgeCheck,
  },
  {
    title: "Made by real creators",
    description:
      "Discover independent shops and makers, then follow the creators whose work fits your stack.",
    icon: Users,
  },
  {
    title: "Transparent reviews",
    description:
      "Ratings and reviews come from real buyers, helping you choose the right asset with confidence.",
    icon: Star,
  },
  {
    title: "Simple, secure shopping",
    description:
      "Clear pricing, secure checkout, and easy access to your purchases from your account.",
    icon: ShieldCheck,
  },
];

const steps = [
  {
    title: "Search or browse",
    description:
      "Find products by name, creator, software, or asset type, or explore the catalog by category.",
    icon: Compass,
  },
  {
    title: "Choose with confidence",
    description:
      "Compare product details, preview images, pricing, and real reviews from other buyers.",
    icon: ShoppingCart,
  },
  {
    title: "Download and create",
    description:
      "Get access to your files after purchase and put your new assets to work right away.",
    icon: Download,
  },
];

export function WhyPixelMartSection() {
  return (
    <section className="border-y bg-muted/30">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-6 flex flex-col gap-1">
          <h2>Why PixelMart</h2>
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
            A marketplace built to help makers find dependable assets and
            support the creators behind them.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map(({ title, description, icon: Icon }) => (
            <HoverLift key={title}>
              <Card className="h-full transition-shadow duration-200 hover:shadow-md">
                <CardContent className="flex h-full flex-col gap-3">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3>{title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </HoverLift>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-6 flex flex-col gap-1">
        <h2>How it works</h2>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          From discovery to download in three simple steps.
        </p>
      </div>

      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map(({ title, description, icon: Icon }, index) => (
          <li key={title} className="h-full">
            <HoverLift>
              <Card className="h-full transition-shadow duration-200 hover:shadow-md">
                <CardContent className="flex h-full flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="flex size-8 items-center justify-center rounded-full border bg-background text-sm font-semibold text-muted-foreground">
                      {index + 1}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <h3>{title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </HoverLift>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex justify-center">
        <Button render={<Link href="/explore" />}>
          Explore products
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
    </section>
  );
}
