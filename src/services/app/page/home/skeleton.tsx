"use client";

import { ProductCardBones } from "@/services/app/_components/product-card";

/** 홈 첫 화면의 Suspense fallback. 계단 배너가 들어올 자리를 그대로 비워 둔다. */
export function HomeSkeleton() {
  return (
    <main className="shop-home wh-wall" aria-busy="true">
      <div className="wh-hero" />
    </main>
  );
}

/** 홈 상품 섹션의 Suspense fallback. NewArrivals 와 같은 격자·카드 크기. 순수 UI. */
export function NewArrivalsSkeleton() {
  return (
    <ul aria-busy="true" className="shop-product-grid">
      {Array.from({ length: 8 }, (_, index) => (
        <li key={index}>
          <ProductCardBones />
        </li>
      ))}
    </ul>
  );
}
