import { z } from "zod";
import type { ImageAsset } from "@/lib/image";
import {
  defaultFitting,
  fittingSchema,
  imageSchema,
  entityId,
  type Fitting,
  type ProductView,
  type CategoryView,
} from "@/lib/commerce";
// Keep links inside this shop; reject protocol-relative and script URLs.
export const storefrontHref = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => /^\/(?!\/)/.test(value) && !/[\\\u0000-\u0020]/.test(value),
    "쇼핑몰 내부 주소를 입력해주세요.",
  );
/** 배너 사진 속 구두 한 켤레의 자리. 사진 너비와 높이를 100으로 본다. 이름과 값은 그 아래에 붙는다. */
const spotSchema = z.object({
  productId: entityId,
  /** 구두의 가운데. */
  x: z.number().min(0).max(100),
  /** 구두 밑창이 닿는 선. */
  y: z.number().min(0).max(100),
  /** 구두 너비. */
  width: z.number().min(4).max(100),
});
export type SpotInput = z.infer<typeof spotSchema>;
export const storefrontSchema = z.object({
  banners: z
    .array(
      z.object({
        image: imageSchema,
        /** 휴대폰에서 보일 세로 사진. 비우면 `image` 를 잘라 쓴다. */
        mobileImage: imageSchema.optional(),
        alt: z.string().trim().min(1).max(160),
        href: storefrontHref,
        enabled: z.boolean(),
        /** 사진 속 구두와 상품을 잇는 자리. 비우면 배너 전체가 연결 주소로 간다. */
        spots: z.array(spotSchema).max(8).default([]),
        /** 휴대폰 사진 속 자리. */
        mobileSpots: z.array(spotSchema).max(8).default([]),
        /** 사진 바탕색. 사진을 받는 동안 보인다. */
        color: z
          .string()
          .regex(/^#[0-9a-f]{6}$/i)
          .optional(),
      }),
    )
    .max(12)
    .default([]),
  /** 가까이 찍은 밑창과 가죽. 누르면 그 구두로 간다. */
  closeups: z
    .array(
      z.object({
        image: imageSchema,
        title: z.string().trim().min(1).max(40),
        href: storefrontHref,
      }),
    )
    .max(12)
    .default([]),
  /** 신은 발. 사진과 그 사진 속 구두. */
  looks: z
    .array(
      z.object({
        image: imageSchema,
        title: z.string().trim().min(1).max(40),
        productIds: z.array(entityId).max(8),
      }),
    )
    .max(24)
    .default([]),
  /** 틀과 치수표, 발 재는 순서. */
  fitting: fittingSchema.default(defaultFitting),
  /** 관리법 화면. 위에서부터 이어진다. */
  care: z
    .array(
      z.object({
        image: imageSchema,
        title: z.string().trim().min(1).max(40),
        text: z.string().trim().max(400).default(""),
      }),
    )
    .max(12)
    .default([]),
  collections: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        productIds: z.array(entityId).max(24),
        /** 상품과 함께 놓는 큰 사진. 비우면 상품만 나온다. */
        image: imageSchema.optional(),
      }),
    )
    .max(24)
    .default([]),
});
export type StorefrontInput = z.infer<typeof storefrontSchema>;
export type Spot = Omit<SpotInput, "productId"> & { product: ProductView };
export type StorefrontView = {
  name: string;
  /** 자리마다 상품을 함께 준다. 이름과 가격이 관리자에서 고친 값을 따라간다. */
  banners: (Omit<
    StorefrontInput["banners"][number],
    "spots" | "mobileSpots"
  > & { spots: Spot[]; mobileSpots: Spot[] })[];
  closeups: StorefrontInput["closeups"];
  looks: { image: ImageAsset; title: string; products: ProductView[] }[];
  fitting: Fitting;
  care: StorefrontInput["care"];
  collections: {
    title: string;
    image?: ImageAsset;
    products: ProductView[];
  }[];
  categories: CategoryView[];
};
export const emptyStorefront = (): StorefrontInput => ({
  banners: [],
  closeups: [],
  looks: [],
  fitting: defaultFitting(),
  care: [],
  collections: [],
});
/** 저장된 자리에 상품을 붙인다. 지웠거나 내린 상품의 자리는 빠진다. */
export const placeSpots = (
  spots: SpotInput[],
  products: ProductView[],
): Spot[] =>
  spots.flatMap(({ productId, ...spot }) => {
    const product = products.find(({ id }) => id === productId);
    return product ? [{ ...spot, product }] : [];
  });
