"use client";
import { Suspense } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { storefrontText as text } from "@/lib/ui-text";
import { LastFinder } from "@/services/app/_components/last-finder";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { ProductListSkeleton } from "@/services/app/page/products/skeleton";
import { LastShelf } from "./last-shelf";
import { MeasureSteps } from "./measure-steps";

/** 발을 재서 틀을 찾고, 그 틀로 만든 구두만 본다. */
export default function Fit() {
  return (
    <AppScreen>
      <main className="wh-page wh-wall">
        <Suspense fallback={<div className="wh-finder" aria-busy="true" />}>
          <LastFinder title={<h1>{text.fitLead}</h1>}>
            <a href="#measure" className="wh-link">
              {text.measure}
            </a>
          </LastFinder>
        </Suspense>
        <Suspense fallback={<ProductListSkeleton />}>
          <LastShelf />
          <MeasureSteps />
        </Suspense>
        <ShopFooter />
      </main>
    </AppScreen>
  );
}
