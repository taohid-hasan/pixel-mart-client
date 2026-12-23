import { Suspense } from "react";
import SellerProductView from "./product-view";

export const instant = false;

export default function SellerProductPage() {
  return (
    <Suspense fallback={<div className="text-sm text-muted-foreground">Loading product...</div>}>
      <SellerProductView />
    </Suspense>
  );
}
