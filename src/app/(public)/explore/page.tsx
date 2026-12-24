import { Suspense } from "react";
import {
  ExploreView,
  ExploreViewSkeleton,
} from "@/components/explore/explore-view";

export default function ExplorePage() {
  return (
    <Suspense fallback={<ExploreViewSkeleton />}>
      <ExploreView />
    </Suspense>
  );
}
