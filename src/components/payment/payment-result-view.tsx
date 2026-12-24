"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  LayoutDashboard,
  RefreshCw,
  Undo2,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type PaymentStatus = "success" | "fail" | "cancel";

interface PaymentResultViewProps {
  status: PaymentStatus;
}

interface PaymentParams {
  tranId: string | null;
  orderId: string | null;
  reason: string | null;
}

interface StatusConfig {
  icon: LucideIcon;
  iconClassName: string;
  title: string;
  description: string;
}

const STATUS_CONFIG: Record<PaymentStatus, StatusConfig> = {
  success: {
    icon: CheckCircle2,
    iconClassName:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    title: "Payment successful",
    description:
      "Your payment was completed successfully and your order is confirmed.",
  },
  fail: {
    icon: XCircle,
    iconClassName: "bg-destructive/10 text-destructive",
    title: "Payment failed",
    description:
      "Your payment could not be completed. Your cart is still available, so you can try checkout again.",
  },
  cancel: {
    icon: Undo2,
    iconClassName: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    title: "Payment cancelled",
    description:
      "You cancelled the payment before it completed. Your cart is still available, so you can try checkout again.",
  },
};

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-t pt-3 first:border-t-0 first:pt-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <dt className="shrink-0 text-xs text-muted-foreground">{label}</dt>
      <dd className="font-mono text-xs break-all text-foreground sm:text-right">
        {value}
      </dd>
    </div>
  );
}

export function PaymentResultView({ status }: PaymentResultViewProps) {
  const config = STATUS_CONFIG[status];
  const StatusIcon = config.icon;
  const [params, setParams] = useState<PaymentParams>({
    tranId: null,
    orderId: null,
    reason: null,
  });

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    setParams({
      tranId: search.get("tranId") || search.get("tran_id") || null,
      orderId: search.get("orderId") || search.get("order_id") || null,
      reason: search.get("reason") || search.get("error") || null,
    });
  }, []);

  const hasDetails = Boolean(params.tranId || params.orderId || params.reason);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col justify-center px-4 py-12 sm:px-6 sm:py-16">
      <Card className="gap-0 py-0">
        <CardHeader className="items-center px-5 pt-6 pb-4 text-center sm:px-6">
          <div
            className={`mx-auto mb-2 flex size-12 items-center justify-center rounded-full ${config.iconClassName}`}
          >
            <StatusIcon className="size-6" aria-hidden="true" />
          </div>
          <CardTitle>
            <h1 className="text-2xl leading-tight">{config.title}</h1>
          </CardTitle>
          <CardDescription className="max-w-sm text-sm leading-6">
            {config.description}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4 px-5 pb-6 sm:px-6">
          {hasDetails ? (
            <dl className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4">
              {params.tranId ? (
                <DetailRow label="Transaction ID" value={params.tranId} />
              ) : null}
              {params.orderId ? (
                <DetailRow label="Order ID" value={params.orderId} />
              ) : null}
              {status !== "success" && params.reason ? (
                <DetailRow label="Reason" value={params.reason} />
              ) : null}
            </dl>
          ) : null}

          <div className="flex flex-col gap-2">
            {status === "success" ? (
              <>
                <Button render={<Link href="/dashboard" />}>
                  <LayoutDashboard aria-hidden="true" />
                  Go to dashboard
                </Button>
                <Button variant="outline" render={<Link href="/explore" />}>
                  <ArrowLeft aria-hidden="true" />
                  Explore products
                </Button>
              </>
            ) : (
              <>
                <Button render={<Link href="/checkout" />}>
                  <RefreshCw aria-hidden="true" />
                  {status === "fail" ? "Try payment again" : "Return to checkout"}
                </Button>
                <Button variant="outline" render={<Link href="/cart" />}>
                  <ArrowLeft aria-hidden="true" />
                  Back to cart
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
