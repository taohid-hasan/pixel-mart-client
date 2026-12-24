import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface PaymentDetailRow {
  label: string;
  value: string;
}

interface PaymentStatusCardProps {
  icon: ReactNode;
  iconClassName: string;
  title: string;
  description: ReactNode;
  details?: PaymentDetailRow[];
  children?: ReactNode;
}

export function PaymentStatusCard({
  icon,
  iconClassName,
  title,
  description,
  details = [],
  children,
}: PaymentStatusCardProps) {
  const rows = details.filter((detail) => Boolean(detail.value));

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col justify-center px-4 py-12 sm:px-6 sm:py-16">
      <Card className="gap-0 py-0">
        <CardHeader className="items-center px-5 pt-6 pb-4 text-center sm:px-6">
          <div
            className={`mx-auto mb-2 flex size-12 items-center justify-center rounded-full ${iconClassName}`}
            aria-hidden="true"
          >
            {icon}
          </div>
          <CardTitle>
            <h1 className="text-2xl leading-tight">{title}</h1>
          </CardTitle>
          <CardDescription className="max-w-md text-sm leading-6">
            {description}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4 px-5 pb-6 sm:px-6">
          {rows.length > 0 ? (
            <dl className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4">
              {rows.map((detail) => (
                <div
                  key={detail.label}
                  className="flex flex-col gap-1 border-t pt-3 first:border-t-0 first:pt-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                >
                  <dt className="shrink-0 text-xs text-muted-foreground">
                    {detail.label}
                  </dt>
                  <dd className="font-mono text-xs break-all text-foreground sm:text-right">
                    {detail.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          {children}
        </CardContent>
      </Card>
    </div>
  );
}
