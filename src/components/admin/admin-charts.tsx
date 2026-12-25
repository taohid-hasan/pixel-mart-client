"use client";

import { useMemo } from "react";
import { ChartColumn } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import type {
  AdminCategoryDistributionPoint,
  AdminMonthlyRevenuePoint,
  AdminRegistrationPoint,
} from "@/lib/api";
import {
  buildAdminRegistrationChartData,
  buildAdminRevenueChartData,
} from "@/lib/admin";
import { formatCurrency } from "@/lib/format";
import { formatCompactCurrency } from "@/lib/seller";

const revenueConfig = {
  revenue: { label: "Gross revenue", color: "var(--chart-1)" },
  platformCommission: {
    label: "Platform commission",
    color: "var(--chart-4)",
  },
  sellerEarnings: { label: "Seller earnings", color: "var(--chart-3)" },
} satisfies ChartConfig;

const registrationConfig = {
  count: { label: "New users", color: "var(--chart-2)" },
} satisfies ChartConfig;

const categoryConfig = {
  count: { label: "Products", color: "var(--chart-1)" },
  approvedCount: { label: "Approved", color: "var(--chart-3)" },
} satisfies ChartConfig;

function ChartEmptyState({ description }: { description: string }) {
  return (
    <Empty className="h-72 border border-dashed bg-muted/20 p-4">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ChartColumn aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>No chart data yet</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

function currencyTooltipFormatter(value: unknown, name: unknown) {
  const key = typeof name === "string" ? name : "";
  const labels: Record<string, string> = {
    revenue: "Gross revenue",
    platformCommission: "Platform commission",
    sellerEarnings: "Seller earnings",
  };
  return (
    <div className="flex w-full items-center justify-between gap-4">
      <span className="text-muted-foreground">{labels[key] ?? key}</span>
      <span className="font-mono font-medium text-foreground tabular-nums">
        {formatCurrency(Number(value) || 0)}
      </span>
    </div>
  );
}

function countTooltipFormatter(value: unknown, name: unknown) {
  const key = typeof name === "string" ? name : "";
  const labels: Record<string, string> = {
    count: "New users",
    approvedCount: "Approved",
  };
  const numeric = Number(value);
  return (
    <div className="flex w-full items-center justify-between gap-4">
      <span className="text-muted-foreground">{labels[key] ?? key}</span>
      <span className="font-mono font-medium text-foreground tabular-nums">
        {Number.isFinite(numeric) ? numeric.toLocaleString() : "0"}
      </span>
    </div>
  );
}

export function AdminRevenueChart({
  data,
}: {
  data: AdminMonthlyRevenuePoint[];
}) {
  const chartData = useMemo(
    () => buildAdminRevenueChartData(data, 12),
    [data],
  );

  if (data.length === 0) {
    return (
      <ChartEmptyState description="Paid order revenue and commission will be charted after the first completed sale." />
    );
  }

  return (
    <ChartContainer
      config={revenueConfig}
      className="aspect-auto h-72 w-full"
    >
      <AreaChart
        data={chartData}
        margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={24}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          width={54}
          tickFormatter={(value) => formatCompactCurrency(Number(value))}
        />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              indicator="dot"
              formatter={currencyTooltipFormatter}
            />
          }
        />
        <ChartLegend
          content={
            <ChartLegendContent className="flex-wrap gap-x-3 gap-y-1" />
          }
        />
        <Area
          dataKey="revenue"
          type="monotone"
          fill="var(--color-revenue)"
          stroke="var(--color-revenue)"
          fillOpacity={0.14}
          strokeWidth={2}
        />
        <Area
          dataKey="platformCommission"
          type="monotone"
          fill="var(--color-platformCommission)"
          stroke="var(--color-platformCommission)"
          fillOpacity={0.16}
          strokeWidth={2}
        />
        <Area
          dataKey="sellerEarnings"
          type="monotone"
          fill="var(--color-sellerEarnings)"
          stroke="var(--color-sellerEarnings)"
          fillOpacity={0.12}
          strokeWidth={2}
        />
      </AreaChart>
    </ChartContainer>
  );
}

export function AdminRegistrationsChart({
  data,
}: {
  data: AdminRegistrationPoint[];
}) {
  const chartData = useMemo(
    () => buildAdminRegistrationChartData(data, 12),
    [data],
  );

  if (data.length === 0) {
    return (
      <ChartEmptyState description="New user signups will be charted here once registrations begin." />
    );
  }

  return (
    <ChartContainer
      config={registrationConfig}
      className="aspect-auto h-72 w-full"
    >
      <BarChart
        data={chartData}
        margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={24}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
          tickMargin={8}
          width={32}
        />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              indicator="dot"
              formatter={countTooltipFormatter}
            />
          }
        />
        <Bar
          dataKey="count"
          fill="var(--color-count)"
          radius={[6, 6, 0, 0]}
          maxBarSize={36}
        />
      </BarChart>
    </ChartContainer>
  );
}

export function AdminCategoryChart({
  data,
}: {
  data: AdminCategoryDistributionPoint[];
}) {
  const chartData = useMemo(
    () =>
      data.map((item) => ({
        name: item.name || "Uncategorized",
        count: Number.isFinite(Number(item.count)) ? Number(item.count) : 0,
        approvedCount: Number.isFinite(Number(item.approvedCount))
          ? Number(item.approvedCount)
          : 0,
      })),
    [data],
  );

  if (chartData.length === 0) {
    return (
      <ChartEmptyState description="Product counts by category will appear here once listings are added." />
    );
  }

  return (
    <ChartContainer
      config={categoryConfig}
      className="aspect-auto h-72 w-full"
    >
      <BarChart
        data={chartData}
        layout="vertical"
        margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
      >
        <CartesianGrid horizontal={false} />
        <XAxis
          type="number"
          allowDecimals={false}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <YAxis
          type="category"
          dataKey="name"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          width={116}
          tick={{ fontSize: 11 }}
        />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              indicator="dot"
              formatter={countTooltipFormatter}
            />
          }
        />
        <ChartLegend
          content={
            <ChartLegendContent className="flex-wrap gap-x-3 gap-y-1" />
          }
        />
        <Bar
          dataKey="count"
          fill="var(--color-count)"
          radius={[0, 4, 4, 0]}
          barSize={12}
        />
        <Bar
          dataKey="approvedCount"
          fill="var(--color-approvedCount)"
          radius={[0, 4, 4, 0]}
          barSize={12}
        />
      </BarChart>
    </ChartContainer>
  );
}
