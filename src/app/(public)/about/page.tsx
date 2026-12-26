import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Box,
  CheckCircle2,
  Code2,
  Component,
  LayoutTemplate,
  ShoppingBag,
  Sparkles,
  Store,
  Type,
} from "lucide-react";
import { WhyPixelMartSection } from "@/components/home/home-info-sections";
import { HoverLift } from "@/components/motion/hover-lift";
import { PageHero } from "@/components/static/page-hero";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const assetTypes = [
  {
    label: "UI Kits",
    query: "UI Kit",
    description:
      "Dashboards, design systems, and component libraries ready to adapt.",
    icon: Component,
  },
  {
    label: "Icons",
    query: "Icons",
    description: "Consistent icon sets for apps, websites, and presentations.",
    icon: Sparkles,
  },
  {
    label: "Templates",
    query: "Template",
    description: "Layouts and starting points for faster projects.",
    icon: LayoutTemplate,
  },
  {
    label: "Mockups",
    query: "Mockup",
    description: "Present your work in realistic device and brand scenes.",
    icon: Box,
  },
  {
    label: "Typography",
    query: "Font",
    description: "Fonts and type assets for polished interfaces.",
    icon: Type,
  },
  {
    label: "Code & Plugins",
    query: "Code",
    description: "Scripts, plugins, and developer tools that save time.",
    icon: Code2,
  },
];

const audiences = [
  {
    title: "For buyers and teams",
    description:
      "Find dependable digital assets without digging through noise. Compare clear listings, real buyer reviews, transparent pricing, and preview images before you buy. After checkout, your orders and downloads stay organized in one dashboard.",
    icon: ShoppingBag,
    points: [
      "Curated products reviewed before they appear",
      "Secure checkout with organized download access",
      "Ratings and reviews from registered buyers",
    ],
    action: { href: "/explore", label: "Explore products" },
  },
  {
    title: "For independent creators",
    description:
      "Open your own storefront and share your work with people who value it. We look after the marketplace experience so you can focus on designing, building, and shipping great digital products.",
    icon: Store,
    points: [
      "A public storefront with your own shop details",
      "Product listings reviewed for catalog quality",
      "Sales and earnings insights in your dashboard",
    ],
    action: { href: "/become-seller", label: "Become a seller" },
  },
];

export default function AboutPage() {
  return (
    <>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-5">
          <PageHero
            badge="About PixelMart"
            title="A curated marketplace for digital creators and the people who use their work"
            description="PixelMart connects independent creators with buyers who need reliable UI kits, icons, templates, code, and more. We bring the catalog together, review what goes live, and make it simple to find the right asset."
            icon={<Sparkles className="text-primary" aria-hidden="true" />}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button render={<Link href="/explore" />}>
              Explore products
              <ArrowRight aria-hidden="true" />
            </Button>
            <Button variant="outline" render={<Link href="/become-seller" />}>
              <Store aria-hidden="true" />
              Become a seller
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <BadgeCheck className="size-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col">
                <CardTitle>
                  <h2>Our story</h2>
                </CardTitle>
                <CardDescription>
                  Why we built PixelMart and what we want it to be.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <p>
              PixelMart started with a simple observation: independent creators
              produce remarkable digital work, but getting that work in front of
              the right buyers is hard. At the same time, buyers spend too much
              time sorting through cluttered listings to find assets they can
              trust.
            </p>
            <p>
              We built PixelMart to close that gap. Every product is reviewed
              before it appears in the catalog, every review comes from a
              registered buyer account, and every creator gets a proper
              storefront to share their work. Our goal is a marketplace that
              feels focused, fair, and genuinely useful for both sides.
            </p>
          </CardContent>
        </Card>
      </div>

      <WhyPixelMartSection />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6 sm:py-12">
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2>What you can find on PixelMart</h2>
            <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
              Browse by asset type and jump straight into the part of the
              catalog you need.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {assetTypes.map(({ label, query, description, icon: Icon }) => (
              <HoverLift key={label}>
                <Link
                  href={`/explore?q=${encodeURIComponent(query)}`}
                  className="group flex h-full flex-col gap-3 rounded-xl border bg-background p-4 transition-colors outline-none hover:border-primary/40 hover:bg-accent/50 focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3>{label}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  </div>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-primary">
                    Browse
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </HoverLift>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2>Built for buyers and creators</h2>
            <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
              One marketplace with a clear experience for each side of the
              exchange.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {audiences.map(
              ({
                title,
                description,
                icon: Icon,
                points,
                action,
              }) => (
                <Card key={title} className="h-full">
                  <CardHeader>
                    <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <CardTitle>
                      <h3>{title}</h3>
                    </CardTitle>
                    <CardDescription className="leading-relaxed">
                      {description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-4">
                    <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                      {points.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 size-4 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-auto w-fit"
                      render={<Link href={action.href} />}
                    >
                      {action.label}
                      <ArrowRight aria-hidden="true" />
                    </Button>
                  </CardContent>
                </Card>
              ),
            )}
          </div>
        </section>

        <Card className="bg-muted/30">
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl">Ready to find your next asset?</h2>
              <p className="text-sm text-muted-foreground sm:text-base">
                Browse the catalog, describe what you need to our AI
                recommendations, or reach out if you have a question.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:shrink-0">
              <Button render={<Link href="/explore" />}>
                Explore products
                <ArrowRight aria-hidden="true" />
              </Button>
              <Button variant="outline" render={<Link href="/contact" />}>
                Contact us
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
