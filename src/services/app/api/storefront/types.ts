import type { Fitting } from "@/lib/commerce";
import type { StorefrontInput, StorefrontView } from "@/lib/storefront";
export type { StorefrontInput, StorefrontView } from "@/lib/storefront";
export interface StorefrontAPI {
  find(): Promise<StorefrontView>;
  /** 틀과 치수표만. 목록과 상세는 홈 전체를 받지 않는다. */
  fitting(): Promise<Fitting>;
}
