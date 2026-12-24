"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, RefreshCw, Undo2, XCircle } from "lucide-react";
import {
  PaymentStatusCard,
  type PaymentDetailRow,
} from "@/components/payment/payment-status-card";
import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";

type PaymentResultStatus = "fail" | "cancel";

interface PaymentResultViewProps {
  status: PaymentResultStatus;
}

interface PaymentParams {
  tranId: string | null;
  reason: string | null;
}

interface StatusConfig {
  icon: ReactNode;
  iconClassName: string;
  title: string;
  description: string;
}

const STATUS_CONFIG: Record<PaymentResultStatus, StatusConfig> = {
  fail: {
    icon: <XCircle className="size-6" aria-hidden="true" />,
    iconClassName: "bg-destructive/10 text-destructive",
    title: "Payment failed",
    description:
      "Your payment could not be completed. Your cart is still available, so you can try checkout again.",
  },
  cancel: {
    icon: <Undo2 className="size-6" aria-hidden="true" />,
    iconClassName: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    title: "Payment cancelled",
    description:
      "You cancelled the payment before it completed. Your cart is still available, so you can try checkout again.",
  },
};

export function PaymentResultView({ status }: PaymentResultViewProps) {
  const config = STATUS_CONFIG[status];
  const [params, setParams] = useState<PaymentParams>({
    tranId: null,
    reason: null,
  });

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    setParams({
      tranId: search.get("tranId") || search.get("tran_id") || null,
      reason: search.get("reason") || search.get("error") || null,
    });
  }, []);

  const details: PaymentDetailRow[] = [];
  if (params.tranId) {
    details.push({ label: "Transaction ID", value: params.tranId });
  }
  if (params.reason) {
    details.push({ label: "Reason", value: params.reason });
  }

  return (
    <PaymentStatusCard
      icon={config.icon}
      iconClassName={config.iconClassName}
      title={config.title}
      description={config.description}
      details={details}
    >
      <div className="flex flex-col gap-2">
        <Button render={<Link href="/checkout" />}>
          <RefreshCw aria-hidden="true" />
          {status === "fail" ? "Try payment again" : "Return to checkout"}
        </Button>
        <Button variant="outline" render={<Link href="/cart" />}>
          <ArrowLeft aria-hidden="true" />
          Back to cart
        </Button>
      </div>
    </PaymentStatusCard>
  );
}
