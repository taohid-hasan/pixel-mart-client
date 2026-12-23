import { Suspense } from "react";
import EditSellerProduct from "./edit-form";

export const instant = false;

export default function EditSellerProductPage() {
  return (
    <Suspense fallback={<div className="text-sm text-muted-foreground">Loading product...</div>}>
      <EditSellerProduct />
    </Suspense>
  );
}
