import type { SellerMonthlyPoint } from "@/lib/api/seller";

export interface SellerChartPoint extends SellerMonthlyPoint {
  label: string;
}

export function formatMonthLabel(month: string) {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) return month;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  if (monthIndex < 0 || monthIndex > 11) return month;
  const date = new Date(Date.UTC(year, monthIndex, 1));
  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function toSafeNumber(value: unknown) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

/**
 * Normalize analytics points and fill missing months with zero values so the
 * chart always shows a continuous timeline for the selected window.
 */
export function buildMonthlyChartData(
  points: SellerMonthlyPoint[],
  months = 12,
): SellerChartPoint[] {
  const safeMonths = Math.min(Math.max(Math.round(months) || 12, 1), 36);
  const byMonth = new Map<string, SellerMonthlyPoint>();

  for (const point of points) {
    if (!point || typeof point.month !== "string") continue;
    if (!/^\d{4}-\d{2}$/.test(point.month)) continue;
    byMonth.set(point.month, {
      month: point.month,
      sales: toSafeNumber(point.sales),
      revenue: toSafeNumber(point.revenue),
      earnings: toSafeNumber(point.earnings),
    });
  }

  const now = new Date();
  const series: SellerChartPoint[] = [];
  for (let offset = safeMonths - 1; offset >= 0; offset -= 1) {
    const date = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1),
    );
    const key = `${date.getUTCFullYear()}-${String(
      date.getUTCMonth() + 1,
    ).padStart(2, "0")}`;
    const point = byMonth.get(key);
    series.push({
      month: key,
      label: formatMonthLabel(key),
      sales: point?.sales ?? 0,
      revenue: point?.revenue ?? 0,
      earnings: point?.earnings ?? 0,
    });
  }

  return series;
}

export function formatCompactCurrency(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(safeValue);
}
