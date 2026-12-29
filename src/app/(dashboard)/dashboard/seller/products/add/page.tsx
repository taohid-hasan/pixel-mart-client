import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductForm } from "@/components/seller/product-form";

export default function NewSellerProductPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="w-fit"
          render={<Link href="/dashboard/seller/products" />}
        >
          <ArrowLeft aria-hidden="true" />
          Back to My Products
        </Button>
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl">Add Product</h2>
          <p className="text-muted-foreground">
            Fill in the product details and upload your files. New products are
            submitted for admin approval.
          </p>
        </div>
      </div>
      <ProductForm mode="create" />
    </div>
  );
}
