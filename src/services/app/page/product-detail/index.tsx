"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousKey } from "@/lib/state";
import { lastsOf } from "@/lib/commerce";
import { storefrontText as text } from "@/lib/ui-text";
import { useCatalog } from "@/services/app/state/catalog";
import { useMobile } from "@comwit/ui";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { Gallery } from "./gallery";
import { Purchase } from "./purchase";
import { Story } from "./story";
import { ProductNotFound } from "./not-found";

export { ProductDetailSkeleton } from "./skeleton";
export { ProductNotFound } from "./not-found";

// 상품 상세. 디자인은 섹션 파일로 나눠 바꾼다(page.ai.md). 담기는 useCart.actions.
//
// 진입 셋이 같은 `.suspend(id)` 한 줄을 탄다(state.ai.md → Detail seed).
//   - 직접 진입·새로고침·공유·봇: suspend → 같은 요청에서 SSR(SEO), 결과는 클라 캐시로 스트리밍.
//   - 목록에서 소프트 내비: detail 모델의 `seed` 가 list 캐시의 항목을 찾아 바로 그린다(`isPartial: true`, 스켈레톤 없음).
//     커밋 뒤 백그라운드로 전체 상세를 다시 받아 최신 재고로 올라간다.
//   - 목록 캐시가 없는 소프트 내비(장바구니 → 상품): 클라에서 기다리는 동안 스켈레톤.
// 상세에만 있는 데이터(관련 상품·리뷰 등)는 별도 query 를 자식 컴포넌트의 자기 Suspense 경계 안에서 `.suspend()` 한다
// (섹션 뼈대 fallback). 치수표는 틀 이름과 옵션 순서에 바로 쓰여 함께 기다린다.
export default function ProductDetail({
  productId,
}: {
  productId: string | undefined;
}) {
  const { isMobile } = useMobile();
  const catalog = useCatalog((state) => ({
    // 뒤로 가는 동안 라우터에서 ID가 사라져도 이 화면의 마지막 조회를 유지한다.
    detail: state.detail.suspend(productId ?? keepPreviousKey),
    fitting: state.fitting.suspend(),
  }));
  // 옵션을 고르면 관리자에서 연결한 사진을 맨 앞에 둔다.
  const [chosen, setChosen] = useState<string>();
  const product = catalog.detail.data;
  if (productId == null && !product && !catalog.detail.isSuccess) return null;

  // 없는 상품은 queryFn 이 null 을 돌려준다(목록 캐시에 남은 삭제 상품도 재조회가 null). 오류는 not-found 가 아니다:
  // seed 위에서 재조회가 실패하면 `isError` 와 함께 목록 항목이 그대로 남는다.
  if (!product) return <ProductNotFound />;

  // 이 템플릿의 목록 항목은 곧 상세(같은 presentProduct)라 `isPartial` 동안에도 모든 필드가 있다.
  // 상세에만 있는 필드를 더하면 `catalog.detail.isPartial ? <SectionBones /> : <Section data={product.x} />` 로 가른다.
  const purchase = (
    <Purchase
      key={product.id}
      product={product}
      mobile={isMobile}
      onSelect={(sku) => {
        const photo = product.detail.swatches.find(
          ({ value, image }) =>
            image && sku.options.some((option) => option.value === value),
        )?.image;
        if (photo) setChosen(photo);
      }}
    />
  );
  // 고르지 않은 색의 사진은 빼고, 고른 색을 맨 앞에 둔다.
  const swatches = product.detail.swatches.flatMap(({ image }) => image ?? []);
  const shown = chosen ?? swatches[0];
  const images = product.images
    .filter(({ url }) => url === shown || !swatches.includes(url))
    .toSorted((a, b) => Number(b.url === shown) - Number(a.url === shown));
  const lasts = lastsOf(product, catalog.fitting.data);
  const { madeToOrder } = product.detail;
  return (
    <main
      aria-busy={catalog.detail.isPartial}
      className="shop-detail wh-wall"
      data-mobile={isMobile || undefined}
    >
      <Gallery key={chosen} name={product.name} images={images} />
      <div className="shop-product-side">
        <section className="shop-product-info">
          <h1>{product.name}</h1>
          <p className="shop-price">{product.priceLabel}</p>
          <p className="shop-description">{product.description}</p>
          {(lasts.length > 0 || madeToOrder) && (
            <dl className="wh-specs">
              {lasts.length > 0 && (
                <div>
                  <dt>{text.lasts}</dt>
                  <dd>{lasts.map(({ name }) => name).join(", ")}</dd>
                </div>
              )}
              {madeToOrder && (
                <div>
                  <dt>{text.madeToOrder}</dt>
                  <dd>{madeToOrder.days} 걸려요</dd>
                </div>
              )}
            </dl>
          )}
          {!isMobile && purchase}
          {isMobile && lasts.length > 0 && (
            <Link href="/fit" className="wh-link">
              내 발에 맞는 틀 찾기
            </Link>
          )}
        </section>
      </div>
      <Story detail={product.detail} />
      <ShopFooter />
      {isMobile && purchase}
    </main>
  );
}
