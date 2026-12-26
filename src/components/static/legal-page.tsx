import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, FileText, Mail } from "lucide-react";
import { PageHero } from "@/components/static/page-hero";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export interface LegalSection {
  id: string;
  title: string;
  content: ReactNode;
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

interface LegalPageProps {
  badge: string;
  title: string;
  description: string;
  updated: string;
  sections: LegalSection[];
}

export function LegalPage({
  badge,
  title,
  description,
  updated,
  sections,
}: LegalPageProps) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
      <PageHero
        badge={badge}
        title={title}
        description={description}
        icon={<FileText className="text-primary" aria-hidden="true" />}
        meta={`Last updated: ${updated}`}
      />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside className="hidden lg:sticky lg:top-24 lg:block lg:w-64 lg:shrink-0">
          <Card className="p-4 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
            <nav aria-label="On this page" className="flex flex-col gap-1">
              <p className="px-2 pb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                On this page
              </p>
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {section.title}
                </a>
              ))}
            </nav>
          </Card>
        </aside>

        <Card className="min-w-0 flex-1 py-6">
          <CardContent className="flex flex-col gap-8 px-5 sm:px-6">
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-heading`}
                className="flex scroll-mt-24 flex-col gap-3"
              >
                <h2 id={`${section.id}-heading`} className="text-xl">
                  {section.title}
                </h2>
                <div className="flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground sm:text-base [&_a]:font-medium [&_a]:text-primary [&_a]:underline-offset-4 [&_a:hover]:underline [&_strong]:font-medium [&_strong]:text-foreground">
                  {section.content}
                </div>
              </section>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-muted/30">
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Mail className="size-4" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-medium">
                Questions about this page?
              </p>
              <p className="text-sm text-muted-foreground">
                Our team is happy to clarify anything here.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="self-start sm:self-auto"
            render={<Link href="/contact" />}
          >
            Contact us
            <ArrowRight aria-hidden="true" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
