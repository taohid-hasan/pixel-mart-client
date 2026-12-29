import Link from "next/link";
import {
  ArrowRight,
  Box,
  Code2,
  Component,
  Layers,
  LayoutTemplate,
  Palette,
  PenTool,
  Sparkles,
  Type,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { FeaturedCreatorsSection } from "@/components/home/featured-creators-section";
import {
  HowItWorksSection,
  WhyPixelMartSection,
} from "@/components/home/home-info-sections";
import { LatestReviewsSection } from "@/components/home/latest-reviews-section";
import { HomeProductSection } from "@/components/home/product-sections";
import { HoverLift } from "@/components/motion/hover-lift";
import { Reveal } from "@/components/motion/reveal";
import { SearchBar } from "@/components/search/search-bar";

const quickSearches = ["UI Kits", "Icons", "Templates", "Mockups"];

const assetTypes = [
  { label: "UI Kits", query: "UI Kit", icon: Component },
  { label: "Icons", query: "Icons", icon: Sparkles },
  { label: "Templates", query: "Template", icon: LayoutTemplate },
  { label: "Mockups", query: "Mockup", icon: Box },
  { label: "Typography", query: "Font", icon: Type },
  { label: "Code & Plugins", query: "Code", icon: Code2 },
];

function UiKitPreview() {
  return (
    <div className="flex h-32 overflow-hidden rounded-lg border bg-background">
      <div className="flex w-12 flex-col gap-1.5 border-r bg-muted/60 p-2">
        <span className="size-2.5 rounded-full bg-primary" />
        <span className="h-1.5 w-full rounded-full bg-muted-foreground/25" />
        <span className="h-1.5 w-3/4 rounded-full bg-muted-foreground/20" />
        <span className="h-1.5 w-4/5 rounded-full bg-muted-foreground/20" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="h-2 w-16 rounded-full bg-foreground/20" />
          <span className="h-4 w-10 rounded-md bg-primary/80" />
        </div>
        <div className="grid flex-1 grid-cols-2 gap-2">
          <div className="rounded-md border bg-muted/40 p-1.5">
            <span className="mb-1 block size-4 rounded bg-primary/15" />
            <span className="mb-1 block h-1.5 w-10 rounded-full bg-foreground/15" />
            <span className="block h-1.5 w-7 rounded-full bg-foreground/10" />
          </div>
          <div className="rounded-md border bg-muted/40 p-1.5">
            <span className="mb-1 block size-4 rounded bg-primary/15" />
            <span className="mb-1 block h-1.5 w-9 rounded-full bg-foreground/15" />
            <span className="block h-1.5 w-6 rounded-full bg-foreground/10" />
          </div>
        </div>
      </div>
    </div>
  );
}

function IconPackPreview() {
  return (
    <div className="grid h-32 grid-cols-4 gap-2 rounded-lg border bg-background p-2.5">
      {[Palette, Layers, PenTool, Sparkles, Component, Box, Code2, Type].map(
        (Icon, index) => (
          <span
            key={index}
            className={
              index % 3 === 0
                ? "flex items-center justify-center rounded-md bg-primary text-primary-foreground"
                : "flex items-center justify-center rounded-md bg-muted text-muted-foreground"
            }
          >
            <Icon className="size-4" aria-hidden="true" />
          </span>
        ),
      )}
    </div>
  );
}

function TemplatePreview() {
  return (
    <div className="flex h-32 flex-col gap-2 rounded-lg border bg-background p-2.5">
      <div className="flex items-center justify-between">
        <span className="h-2 w-8 rounded-full bg-primary" />
        <div className="flex gap-1">
          <span className="h-1.5 w-5 rounded-full bg-muted-foreground/20" />
          <span className="h-1.5 w-5 rounded-full bg-muted-foreground/20" />
        </div>
      </div>
      <div className="flex flex-1 items-center gap-2 rounded-md bg-muted/50 p-2">
        <div className="flex-1 space-y-1.5">
          <span className="block h-2 w-4/5 rounded-full bg-foreground/20" />
          <span className="block h-1.5 w-3/5 rounded-full bg-foreground/12" />
          <span className="mt-2 block h-4 w-12 rounded-md bg-primary/80" />
        </div>
        <div className="h-full w-14 shrink-0 rounded-md bg-primary/15" />
      </div>
    </div>
  );
}

function TypographyPreview() {
  return (
    <div className="flex h-32 items-center gap-3 rounded-lg border bg-background p-3">
      <span className="font-heading text-5xl font-semibold tracking-tight text-foreground">
        Aa
      </span>
      <div className="flex flex-1 flex-col gap-1.5">
        <span className="h-2.5 w-full rounded-full bg-foreground/25" />
        <span className="h-2 w-5/6 rounded-full bg-foreground/15" />
        <span className="h-2 w-3/4 rounded-full bg-foreground/15" />
        <span className="mt-1 h-4 w-12 rounded-md border border-primary/40 bg-primary/10" />
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <Reveal>
        <section className="relative w-full overflow-hidden border-b bg-muted/25">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_oklch,var(--border),transparent_55%)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklch,var(--border),transparent_55%)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,var(--foreground)_30%,transparent_75%)]" style={{ backgroundSize: "3rem 3rem" }}
        />
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-24">
          <div className="flex flex-col items-start gap-6">
            <Badge
              variant="outline"
              className="gap-1.5 border-primary/25 bg-background/80 py-1 pr-3 pl-1.5 text-xs font-medium text-foreground"
            >
              <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Sparkles className="size-3" aria-hidden="true" />
              </span>
              Digital assets for makers
            </Badge>

            <div className="flex flex-col gap-4">
              <h1 className="text-4xl leading-[1.08] sm:text-5xl lg:text-[3.4rem]">
                Find the right digital assets, faster.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Discover UI kits, icons, templates, fonts, and more from
                independent creators. Search by product, creator, software, or
                asset type.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3">
              <SearchBar size="lg" id="hero-search" />
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Popular:</span>
                {quickSearches.map((term) => (
                  <Link
                    key={term}
                    href={`/explore?q=${encodeURIComponent(term)}`}
                    className="rounded-full border bg-background px-2.5 py-1 font-medium transition-colors hover:border-primary/40 hover:text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg" render={<Link href="/explore" />}>
                Explore Products
                <ArrowRight aria-hidden="true" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                render={<Link href="/become-seller" />}
              >
                Start Selling
              </Button>
            </div>
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-4 -z-10 rounded-3xl bg-primary/5"
            />
            <div className="rounded-2xl border bg-background/90 p-4 shadow-sm backdrop-blur sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">Asset preview</p>
                  <p className="text-xs text-muted-foreground">
                    A quick look at what you can find
                  </p>
                </div>
                <span className="flex gap-1.5" aria-hidden="true">
                  <span className="size-2 rounded-full bg-border" />
                  <span className="size-2 rounded-full bg-border" />
                  <span className="size-2 rounded-full bg-border" />
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <HoverLift>
                  <Card className="h-full gap-0 py-0 transition-shadow duration-200 hover:shadow-md">
                    <CardHeader className="px-3 pt-3 pb-0">
                      <p className="text-xs font-medium text-muted-foreground">
                        UI Kits
                      </p>
                    </CardHeader>
                    <CardContent className="p-3">
                      <UiKitPreview />
                    </CardContent>
                  </Card>
                </HoverLift>
                <HoverLift>
                  <Card className="h-full gap-0 py-0 transition-shadow duration-200 hover:shadow-md">
                    <CardHeader className="px-3 pt-3 pb-0">
                      <p className="text-xs font-medium text-muted-foreground">
                        Icons
                      </p>
                    </CardHeader>
                    <CardContent className="p-3">
                      <IconPackPreview />
                    </CardContent>
                  </Card>
                </HoverLift>
                <HoverLift>
                  <Card className="h-full gap-0 py-0 transition-shadow duration-200 hover:shadow-md">
                    <CardHeader className="px-3 pt-3 pb-0">
                      <p className="text-xs font-medium text-muted-foreground">
                        Templates
                      </p>
                    </CardHeader>
                    <CardContent className="p-3">
                      <TemplatePreview />
                    </CardContent>
                  </Card>
                </HoverLift>
                <HoverLift>
                  <Card className="h-full gap-0 py-0 transition-shadow duration-200 hover:shadow-md">
                    <CardHeader className="px-3 pt-3 pb-0">
                      <p className="text-xs font-medium text-muted-foreground">
                        Typography
                      </p>
                    </CardHeader>
                    <CardContent className="p-3">
                      <TypographyPreview />
                    </CardContent>
                  </Card>
                </HoverLift>
              </div>
            </div>
          </div>
        </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="mb-6 flex flex-col gap-1">
            <h2 className="text-2xl">Browse by asset type</h2>
            <p className="text-sm text-muted-foreground">
              Jump straight into the kind of asset you need.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {assetTypes.map(({ label, query, icon: Icon }) => (
              <HoverLift key={label}>
                <Link
                  href={`/explore?q=${encodeURIComponent(query)}`}
                  className="group flex h-full flex-col gap-3 rounded-xl border bg-background p-4 transition-colors hover:border-primary/40 hover:bg-accent/50 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-medium">{label}</span>
                </Link>
              </HoverLift>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <HomeProductSection kind="featured" />
      </Reveal>
      <Reveal>
        <HomeProductSection kind="trending" />
      </Reveal>
      <Reveal>
        <FeaturedCreatorsSection />
      </Reveal>
      <Reveal>
        <WhyPixelMartSection />
      </Reveal>
      <Reveal>
        <LatestReviewsSection />
      </Reveal>
      <Reveal>
        <HomeProductSection kind="recent" />
      </Reveal>
      <Reveal>
        <HowItWorksSection />
      </Reveal>
    </div>
  );
}
