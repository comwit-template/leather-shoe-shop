import type { StorefrontAPI } from "@/services/app/api/storefront";
import { placeSpots } from "@/lib/storefront";
import type { MockData } from "../data";
import { mockApi } from "../runtime";

const active = (db: MockData, ids: string[]) =>
  ids.flatMap((id) =>
    db.products.filter(
      (product) => product.id === id && product.status === "active",
    ),
  );

export const storefront = {
  find: mockApi<StorefrontAPI["find"]>((db) => ({
    name: db.settings.name,
    banners: db.storefront.banners
      .filter((banner) => banner.enabled)
      .map((banner) => ({
        ...banner,
        spots: placeSpots(banner.spots, db.products),
        mobileSpots: placeSpots(banner.mobileSpots, db.products),
      })),
    closeups: db.storefront.closeups,
    looks: db.storefront.looks.map(({ productIds, ...look }) => ({
      ...look,
      products: active(db, productIds),
    })),
    fitting: db.storefront.fitting,
    care: db.storefront.care,
    categories: db.categories,
    collections: db.storefront.collections
      .map(({ productIds, ...section }) => ({
        ...section,
        products: active(db, productIds),
      }))
      .filter((section) => section.products.length > 0),
  })),
  fitting: mockApi<StorefrontAPI["fitting"]>((db) => db.storefront.fitting),
} satisfies StorefrontAPI;
