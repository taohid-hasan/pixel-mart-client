import { Suspense } from "react";
import {
  ProductDetailSkeleton,
  ProductDetailView,
} from "@/components/products/product-detail-view";

export const instant = false;

async function ProductDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductDetailView key={id} productId={id} />;
}

export default function ProductDetailPage({ params }: PageProps<"/products/[id]">) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}
