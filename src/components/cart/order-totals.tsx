import { formatCurrency } from "@/lib/format";
import type { CartSummary } from "@/lib/marketplace-types";

interface OrderTotalsProps {
  summary: CartSummary;
}

export function OrderTotals({ summary }: OrderTotalsProps) {
  const subtotal = Number.isFinite(summary.subtotal) ? summary.subtotal : 0;
  const discount = Number.isFinite(summary.discount) ? summary.discount : 0;
  const finalAmount = Number.isFinite(summary.finalAmount)
    ? summary.finalAmount
    : 0;

  return (
    <dl className="flex flex-col gap-2.5 text-sm">
      <div className="flex items-center justify-between gap-4">
        <dt className="text-muted-foreground">Subtotal</dt>
        <dd className="font-medium text-foreground">{formatCurrency(subtotal)}</dd>
      </div>
      <div className="flex items-center justify-between gap-4">
        <dt className="text-muted-foreground">Discount</dt>
        <dd
          className={
            discount > 0
              ? "font-medium text-emerald-600 dark:text-emerald-400"
              : "font-medium text-foreground"
          }
        >
          {discount > 0
            ? `-${formatCurrency(discount)}`
            : formatCurrency(0)}
        </dd>
      </div>
      <div className="mt-1 flex items-center justify-between gap-4 border-t pt-3 text-base font-semibold">
        <dt>Final amount</dt>
        <dd>{formatCurrency(finalAmount)}</dd>
      </div>
    </dl>
  );
}
