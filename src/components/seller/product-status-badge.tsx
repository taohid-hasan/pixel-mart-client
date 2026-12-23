import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type ProductStatus = "pending" | "approved" | "rejected" | "archived";

const STATUS_STYLES: Record<ProductStatus, string> = {
  pending:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  approved:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  rejected: "border-destructive/30 bg-destructive/10 text-destructive",
  archived: "border-border bg-muted text-muted-foreground",
};

export function ProductStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const normalized = (status || "pending") as ProductStatus;
  return (
    <Badge
      variant="outline"
      className={cn("capitalize", STATUS_STYLES[normalized], className)}
    >
      {status}
    </Badge>
  );
}
