import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Sparkles,
  Store,
} from "lucide-react";
import { ContactFaq } from "@/components/contact/contact-faq";
import { ContactForm } from "@/components/contact/contact-form";
import { PageHero } from "@/components/static/page-hero";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const contactMethods = [
  {
    title: "Email support",
    description: "Best for account, order, seller, and policy questions.",
    icon: Mail,
    href: "mailto:support@pixelmart.com",
    linkLabel: "support@pixelmart.com",
  },
  {
    title: "Call support",
    description: "Prefer to talk it through? Reach our support line.",
    icon: Phone,
    href: "tel:+15551234567",
    linkLabel: "+1 (555) 123-4567",
  },
  {
    title: "Visit or write",
    description: "Our team is based in San Francisco, California.",
    icon: MapPin,
    href: null,
    linkLabel: null,
    address: "123 Market Street, San Francisco, CA 94103",
  },
];

const quickLinks = [
  {
    href: "/dashboard/buyer/purchases",
    label: "Purchases & downloads",
    description: "Access the products you have purchased.",
    icon: ShoppingBag,
  },
  {
    href: "/become-seller",
    label: "Seller applications",
    description: "Apply to open your own PixelMart storefront.",
    icon: Store,
  },
  {
    href: "/recommendations",
    label: "AI recommendations",
    description: "Describe what you need and get matched products.",
    icon: Sparkles,
  },
  {
    href: "/explore",
    label: "Explore products",
    description: "Browse the catalog by category, price, and rating.",
    icon: Compass,
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
      <PageHero
        badge="Contact"
        title="We would love to hear from you"
        description="Questions about an order, selling on PixelMart, or how the marketplace works? Reach out and our team will point you in the right direction."
        icon={<Mail className="text-primary" aria-hidden="true" />}
      />

      <section
        aria-label="Contact methods"
        className="grid gap-4 md:grid-cols-3"
      >
        {contactMethods.map(
          ({ title, description, icon: Icon, href, linkLabel, address }) => (
            <Card key={title} className="h-full">
              <CardHeader>
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <CardTitle>
                  <h2 className="text-lg">{title}</h2>
                </CardTitle>
                <CardDescription className="leading-relaxed">
                  {description}
                </CardDescription>
              </CardHeader>
              <CardContent className="mt-auto">
                {href && linkLabel ? (
                  <a
                    href={href}
                    className="text-sm font-medium break-words text-primary underline-offset-4 hover:underline outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
                  >
                    {linkLabel}
                  </a>
                ) : (
                  <p className="text-sm font-medium break-words">
                    {address}
                  </p>
                )}
              </CardContent>
            </Card>
          ),
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <ContactForm />

        <Card>
          <CardHeader>
            <CardTitle>
              <h2 className="text-xl">Quick help</h2>
            </CardTitle>
            <CardDescription>
              Looking for something specific? These pages may answer your
              question faster.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {quickLinks.map(({ href, label, description, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex items-center gap-3 rounded-lg border bg-background p-3 transition-colors outline-none hover:border-primary/40 hover:bg-accent/50 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-medium">{label}</span>
                  <span className="text-xs leading-relaxed text-muted-foreground">
                    {description}
                  </span>
                </span>
                <ArrowRight
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      <ContactFaq />
    </div>
  );
}
