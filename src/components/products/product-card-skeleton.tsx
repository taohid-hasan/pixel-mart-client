import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface ProductCardSkeletonProps {
  showReason?: boolean;
}

export function ProductCardSkeleton({
  showReason = false,
}: ProductCardSkeletonProps = {}) {
  return (
    <Card className="h-full gap-0 overflow-hidden py-0">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-5 w-5/6" />
          <Skeleton className="h-5 w-1/2" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
        {showReason ? <Skeleton className="h-16 w-full rounded-lg" /> : null}
        <div className="flex items-center gap-2">
          <Skeleton className="size-6 rounded-full" />
          <Skeleton className="h-3.5 w-24" />
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 border-t pt-3">
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-3 w-12" />
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <Skeleton className="h-3.5 w-10" />
            <Skeleton className="h-3 w-14" />
          </div>
        </div>
      </div>
    </Card>
  );
}
