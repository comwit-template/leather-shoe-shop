"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { useMobile } from "@comwit/ui";
import { shopInfo } from "@/lib/shop-info";
import { ProductCard } from "@/services/app/_components/product-card";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useCatalog } from "@/services/app/state/catalog";
import { Closeups } from "./closeups";
import { StairBanner } from "./stair-banner";
import { WornRow } from "./worn-row";

export function HomeContent({
  newArrivals,
  fit,
}: {
  newArrivals: ReactNode;
  fit?: ReactNode;
}) {
  const { isMobile } = useMobile();
  const home = useCatalog((s) => s.home.suspend()).data;
  if (!home) return null;
  const categories = home.categories.length > 0 && (
    <nav aria-label="상품 카테고리" className="shop-categories">
      {home.categories.map((category) => (
        <Link key={category.id} href={`/products?category=${category.id}`}>
          {category.name}
        </Link>
      ))}
    </nav>
  );
  return (
    <main className="shop-home wh-wall">
      {home.banners.length > 0 && (
        <StairBanner name={shopInfo.name} banners={home.banners} />
      )}
      {!isMobile && categories}
      {newArrivals}
      {isMobile && categories}
      {fit}
      <WornRow looks={home.looks} />
      {home.collections.map((collection, index) => (
        <section key={collection.title + index} className="wh-section">
          <h2>{collection.title}</h2>
          <ul className="shop-product-grid">
            {collection.image && (
              <li className="shop-section-photo">
                <img
                  src={collection.image.url}
                  width={collection.image.width}
                  height={collection.image.height}
                  alt=""
                  loading="lazy"
                />
              </li>
            )}
            {collection.products.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Closeups closeups={home.closeups} />
      <ShopFooter />
    </main>
  );
}
