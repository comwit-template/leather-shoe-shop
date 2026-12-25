"use server";
import { createAction } from "@/lib/utils";
import {
  storefrontRepository,
  catalogRepository,
  CommerceError,
} from "@/server/repository";
import {
  storefrontSchema,
  emptyStorefront,
  placeSpots,
  type StorefrontView,
} from "@/lib/storefront";
import {
  commerceAction,
  presentCategory,
  presentProduct,
} from "@/server/commerce";
import { config } from "@/server/config";
/** 판매 중인 상품만. 지웠거나 내린 상품은 진열에서 조용히 빠진다. */
async function findActive(id: string) {
  try {
    return presentProduct(await catalogRepository.findById(id, true));
  } catch (error) {
    if (error instanceof CommerceError && error.code === "NOT_FOUND")
      return null;
    throw error;
  }
}
const findAllActive = async (ids: string[]) =>
  (await Promise.all([...new Set(ids)].map(findActive))).filter(
    (product) => product !== null,
  );
async function _find(): Promise<StorefrontView> {
  return commerceAction(async () => {
    const raw = await storefrontRepository.find();
    const content = raw
      ? storefrontSchema.parse(JSON.parse(raw))
      : emptyStorefront();
    const [banners, looks, collections] = await Promise.all([
      Promise.all(
        content.banners
          .filter((banner) => banner.enabled)
          .map(async (banner) => {
            const { spots, mobileSpots } = banner;
            const found = await findAllActive(
              [...spots, ...mobileSpots].map(({ productId }) => productId),
            );
            return {
              ...banner,
              spots: placeSpots(spots, found),
              mobileSpots: placeSpots(mobileSpots, found),
            };
          }),
      ),
      Promise.all(
        content.looks.map(async ({ productIds, ...look }) => ({
          ...look,
          products: await findAllActive(productIds),
        })),
      ),
      Promise.all(
        content.collections.map(async ({ productIds, ...section }) => ({
          ...section,
          products: await findAllActive(productIds),
        })),
      ),
    ]);
    return {
      name: config.SHOP_NAME,
      banners,
      closeups: content.closeups,
      looks,
      fitting: content.fitting,
      care: content.care,
      collections: collections.filter((section) => section.products.length > 0),
      categories: (await catalogRepository.findCategories()).map(
        presentCategory,
      ),
    };
  });
}
export const find = createAction(_find);
