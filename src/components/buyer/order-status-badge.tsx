import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  paid: "border-success/30 bg-success/10 text-success-strong",
  completed:
    "border-info/30 bg-info/10 text-info-strong",
  pending:
    "border-warning/30 bg-warning/10 text-warning-strong",
  failed: "border-destructive/30 bg-destructive/10 text-destructive",
  cancelled: "border-border bg-muted text-muted-foreground",
};

export function OrderStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const normalized = (status || "pending").toLowerCase();
  return (
    <Badge
      variant="outline"
      className={cn(
        "capitalize",
        STATUS_STYLES[normalized] ?? STATUS_STYLES.pending,
        className,
      )}
    >
      {status}
    </Badge>
  );
}
