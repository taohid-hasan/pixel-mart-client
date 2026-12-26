import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function PublicLoading() {
  return (
    <div
      className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className="flex flex-col gap-3">
        <Skeleton className="h-5 w-28 rounded-full" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-4 w-full max-w-xl" />
        <Skeleton className="h-4 w-3/4 max-w-md" />
      </div>

      <Skeleton className="h-28 w-full rounded-xl" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index} className="h-full p-4">
            <div className="flex h-full flex-col gap-3">
              <Skeleton className="size-10 rounded-lg" />
              <Skeleton className="h-5 w-3/5" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="mt-auto h-4 w-1/3" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
