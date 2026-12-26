"use client";

import Link from "next/link";
import { lastsOf, type ProductView } from "@/lib/commerce";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { useFoot } from "./use-foot";

/**
 * 상품 카드(목록·홈 공용). 옆모습을 보여 주고, 마우스를 올리면 신은 모습(세 번째 사진)으로 바뀐다.
 * 발 치수를 적어 둔 손님에게는 맞는 틀과 치수가 남아 있는지도 적는다.
 * 정식 상세 주소로 가는 평범한 `<Link>` 다 — 클릭 액션이 없다. 상세는 detail 모델의 `seed` 가 list 캐시에서 이 항목을 찾아
 * 바로 그린다(state.ai.md → Detail seed).
 */
export function ProductCard({ product }: { product: ProductView }) {
  const { fitting, suggestion } = useFoot();
  const [side, , worn] = product.images;
  const soldOut = product.skus.every((sku) => sku.available < 1);
  const lasts = lastsOf(product, fitting);
  const { size, last } = suggestion;
  const mine =
    last &&
    size &&
    product.skus.find((sku) =>
      [last.name, String(size)].every((value) =>
        sku.options.some((option) => option.value === value),
      ),
    );
  return (
    <Link href={`/products/${product.id}`} className="wh-card">
      <span className="wh-card-photo">
        {side ? (
          <img
            src={side.thumb ?? side.url}
            srcSet={
              side.thumb ? `${side.thumb} 560w, ${side.url} 1120w` : undefined
            }
            sizes="(max-width: 768px) 50vw, 25vw"
            width={side.width}
            height={side.height}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : null}
        {worn ? (
          <img
            className="wh-card-worn"
            src={worn.thumb ?? worn.url}
            width={worn.width}
            height={worn.height}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : null}
      </span>
      <span className="wh-card-name">{product.name}</span>
      <span className="wh-card-price">
        {soldOut ? "품절" : product.priceLabel}
      </span>
      {mine ? (
        <small>
          {mine.available > 0
            ? `${last.name} ${size} 선택 가능`
            : `${last.name} ${size} 품절`}
        </small>
      ) : lasts.length > 0 ? (
        <small>{lasts.map(({ name }) => name).join(", ")}</small>
      ) : null}
    </Link>
  );
}

/** ProductCard 와 같은 자리·크기의 뼈대. 목록·홈 Suspense fallback 이 쓴다. */
export function ProductCardBones() {
  return (
    <div aria-hidden className="wh-card">
      <Skeleton className="wh-card-photo rounded-none" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-5 w-16" />
    </div>
  );
}
