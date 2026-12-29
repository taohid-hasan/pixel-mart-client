import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type ProductStatus = "pending" | "approved" | "rejected" | "archived";

const STATUS_STYLES: Record<ProductStatus, string> = {
  pending:
    "border-warning/30 bg-warning/10 text-warning-strong",
  approved:
    "border-success/30 bg-success/10 text-success-strong",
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
