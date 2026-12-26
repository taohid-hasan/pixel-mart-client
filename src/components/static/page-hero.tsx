import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";

interface PageHeroProps {
  badge: string;
  title: string;
  description: string;
  icon?: ReactNode;
  meta?: string;
}

export function PageHero({
  badge,
  title,
  description,
  icon,
  meta,
}: PageHeroProps) {
  return (
    <div className="flex flex-col gap-3">
      <Badge variant="secondary" className="w-fit gap-1.5">
        {icon}
        {badge}
      </Badge>
      <h1 className="text-2xl leading-tight sm:text-3xl">{title}</h1>
      <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
        {description}
      </p>
      {meta ? <p className="text-xs text-muted-foreground">{meta}</p> : null}
    </div>
  );
}
