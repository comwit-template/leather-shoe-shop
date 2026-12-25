"use client";
import { Suspense, type ReactNode } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { HomeContent } from "./content";
import { HomeSkeleton } from "./skeleton";
export { NewArrivals } from "./new-arrivals";
export { HomeFinder } from "./home-finder";
export { NewArrivalsSkeleton } from "./skeleton";
export default function Home({
  newArrivals,
  fit,
}: {
  newArrivals: ReactNode;
  fit?: ReactNode;
}) {
  return (
    <AppScreen>
      <Suspense fallback={<HomeSkeleton />}>
        <HomeContent newArrivals={newArrivals} fit={fit} />
      </Suspense>
    </AppScreen>
  );
}
