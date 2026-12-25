import { Suspense } from "react";
import {
  PublicSellerSkeleton,
  PublicSellerView,
} from "@/components/sellers/public-seller-view";

export const instant = false;

async function SellerProfile({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PublicSellerView key={id} sellerId={id} />;
}

export default function PublicSellerPage({
  params,
}: PageProps<"/sellers/[id]">) {
  return (
    <Suspense fallback={<PublicSellerSkeleton />}>
      <SellerProfile params={params} />
    </Suspense>
  );
}
