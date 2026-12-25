import type {
  AdminMonthlyRevenuePoint,
  AdminRegistrationPoint,
} from "@/lib/api/admin";
import { formatMonthLabel } from "@/lib/seller";

export interface AdminRevenueChartPoint extends AdminMonthlyRevenuePoint {
  label: string;
}

export interface AdminRegistrationChartPoint extends AdminRegistrationPoint {
  label: string;
}

function toSafeNumber(value: unknown) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

function getMonthKeys(months: number) {
  const safeMonths = Math.min(Math.max(Math.round(months) || 12, 1), 36);
  const now = new Date();
  const keys: string[] = [];
  for (let offset = safeMonths - 1; offset >= 0; offset -= 1) {
    const date = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1),
    );
    keys.push(
      `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(
        2,
        "0",
      )}`,
    );
  }
  return keys;
}

export function buildAdminRevenueChartData(
  points: AdminMonthlyRevenuePoint[],
  months = 12,
): AdminRevenueChartPoint[] {
  const byMonth = new Map<string, AdminMonthlyRevenuePoint>();
  for (const point of points) {
    if (!point || typeof point.month !== "string") continue;
    if (!/^\d{4}-\d{2}$/.test(point.month)) continue;
    byMonth.set(point.month, {
      month: point.month,
      orders: toSafeNumber(point.orders),
      revenue: toSafeNumber(point.revenue),
      platformCommission: toSafeNumber(point.platformCommission),
      sellerEarnings: toSafeNumber(point.sellerEarnings),
    });
  }

  return getMonthKeys(months).map((key) => {
    const point = byMonth.get(key);
    return {
      month: key,
      label: formatMonthLabel(key),
      orders: point?.orders ?? 0,
      revenue: point?.revenue ?? 0,
      platformCommission: point?.platformCommission ?? 0,
      sellerEarnings: point?.sellerEarnings ?? 0,
    };
  });
}

export function buildAdminRegistrationChartData(
  points: AdminRegistrationPoint[],
  months = 12,
): AdminRegistrationChartPoint[] {
  const byMonth = new Map<string, AdminRegistrationPoint>();
  for (const point of points) {
    if (!point || typeof point.month !== "string") continue;
    if (!/^\d{4}-\d{2}$/.test(point.month)) continue;
    byMonth.set(point.month, {
      month: point.month,
      count: toSafeNumber(point.count),
      buyers: toSafeNumber(point.buyers),
      sellers: toSafeNumber(point.sellers),
    });
  }

  return getMonthKeys(months).map((key) => {
    const point = byMonth.get(key);
    return {
      month: key,
      label: formatMonthLabel(key),
      count: point?.count ?? 0,
      buyers: point?.buyers ?? 0,
      sellers: point?.sellers ?? 0,
    };
  });
}
