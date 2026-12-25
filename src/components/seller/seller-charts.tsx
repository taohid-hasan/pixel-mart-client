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
import type { SellerMonthlyPoint } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import {
  buildMonthlyChartData,
  formatCompactCurrency,
} from "@/lib/seller";

const revenueConfig = {
  revenue: { label: "Revenue", color: "var(--chart-1)" },
  earnings: { label: "Earnings", color: "var(--chart-3)" },
} satisfies ChartConfig;

const salesConfig = {
  sales: { label: "Sales", color: "var(--chart-2)" },
} satisfies ChartConfig;

const earningsConfig = {
  earnings: { label: "Earnings", color: "var(--chart-3)" },
} satisfies ChartConfig;

function ChartEmptyState({ description }: { description: string }) {
  return (
    <Empty className="h-64 border border-dashed bg-muted/20 p-4">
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
    revenue: "Revenue",
    earnings: "Earnings",
    sales: "Sales",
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

interface ChartProps {
  data: SellerMonthlyPoint[];
}

export function SellerRevenueChart({ data }: ChartProps) {
  const chartData = useMemo(
    () => buildMonthlyChartData(data, 12),
    [data],
  );

  if (data.length === 0) {
    return (
      <ChartEmptyState description="Paid sales will appear here once orders start coming in." />
    );
  }

  return (
    <ChartContainer
      config={revenueConfig}
      className="aspect-auto h-64 w-full"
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
        <ChartLegend content={<ChartLegendContent />} />
        <Area
          dataKey="revenue"
          type="monotone"
          fill="var(--color-revenue)"
          stroke="var(--color-revenue)"
          fillOpacity={0.16}
          strokeWidth={2}
        />
        <Area
          dataKey="earnings"
          type="monotone"
          fill="var(--color-earnings)"
          stroke="var(--color-earnings)"
          fillOpacity={0.14}
          strokeWidth={2}
        />
      </AreaChart>
    </ChartContainer>
  );
}

export function SellerSalesChart({ data }: ChartProps) {
  const chartData = useMemo(
    () => buildMonthlyChartData(data, 12),
    [data],
  );

  if (data.length === 0) {
    return (
      <ChartEmptyState description="Monthly paid units will be charted after your first sale." />
    );
  }

  return (
    <ChartContainer config={salesConfig} className="aspect-auto h-64 w-full">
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
              formatter={currencyTooltipFormatter}
            />
          }
        />
        <Bar
          dataKey="sales"
          fill="var(--color-sales)"
          radius={[6, 6, 0, 0]}
          maxBarSize={36}
        />
      </BarChart>
    </ChartContainer>
  );
}

export function SellerEarningsChart({ data }: ChartProps) {
  const chartData = useMemo(
    () => buildMonthlyChartData(data, 12),
    [data],
  );

  if (data.length === 0) {
    return (
      <ChartEmptyState description="Your monthly net earnings will be charted after your first paid sale." />
    );
  }

  return (
    <ChartContainer
      config={earningsConfig}
      className="aspect-auto h-64 w-full"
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
        <Area
          dataKey="earnings"
          type="monotone"
          fill="var(--color-earnings)"
          stroke="var(--color-earnings)"
          fillOpacity={0.18}
          strokeWidth={2}
        />
      </AreaChart>
    </ChartContainer>
  );
}
