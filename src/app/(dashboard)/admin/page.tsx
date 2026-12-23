import Link from "next/link";
import { ArrowRight, ClipboardList, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AdminDashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">Admin Overview</h2>
        <p className="text-muted-foreground">
          Review seller applications and moderate products across PixelMart.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ClipboardList className="size-5" aria-hidden="true" />
            </div>
            <CardTitle>
              <h3>Seller Applications</h3>
            </CardTitle>
            <CardDescription>
              Approve or reject requests from buyers who want to sell.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              render={<Link href="/admin/applications" />}
            >
              Review Applications
              <ArrowRight aria-hidden="true" />
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <PackageCheck className="size-5" aria-hidden="true" />
            </div>
            <CardTitle>
              <h3>Product Approvals</h3>
            </CardTitle>
            <CardDescription>
              Moderate new and updated seller products.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" render={<Link href="/admin/products" />}>
              Moderate Products
              <ArrowRight aria-hidden="true" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
