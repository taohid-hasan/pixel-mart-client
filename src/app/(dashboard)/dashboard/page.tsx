import Link from "next/link";
import { ArrowRight, Package, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">Overview</h2>
        <p className="text-muted-foreground">
          Welcome to your buyer dashboard. Track your orders and manage your
          account from here.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Package className="size-5" aria-hidden="true" />
            </div>
            <CardTitle>
              <h3>My Orders</h3>
            </CardTitle>
            <CardDescription>
              View your order history and track deliveries.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" render={<Link href="/dashboard/orders" />}>
              View Orders
              <ArrowRight aria-hidden="true" />
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Store className="size-5" aria-hidden="true" />
            </div>
            <CardTitle>
              <h3>Start Selling</h3>
            </CardTitle>
            <CardDescription>
              Apply to open your own store on PixelMart.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" render={<Link href="/become-seller" />}>
              Become a Seller
              <ArrowRight aria-hidden="true" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
