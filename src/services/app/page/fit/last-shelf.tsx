"use client";
import { lastsOf } from "@/lib/commerce";
import { ProductCard } from "@/services/app/_components/product-card";
import { useFoot } from "@/services/app/_components/use-foot";
import { useCatalog } from "@/services/app/state/catalog";

// 치수를 바꿀 때마다 다시 받지 않게 한 번에 받아 두고 고른다. 한 번에 100켤레까지 본다.
const SHOES = {
  filter: { search: "", status: "" },
  pageable: { page: 1, limit: 100 },
};

export function LastShelf() {
  const { fitting, suggestion } = useFoot();
  const list = useCatalog((s) => s.list.suspend(SHOES));
  if (list.isError) return <p role="alert">{list.error}</p>;
  const { last } = suggestion;
  const shoes = last
    ? list.data.items.filter((product) =>
        lastsOf(product, fitting).some(({ id }) => id === last.id),
      )
    : list.data.items;
  return (
    <section className="wh-section">
      <h2 aria-live="polite">
        {last
          ? shoes.length
            ? `${last.name}로 만든 구두 ${shoes.length}켤레`
            : `${last.name}로 만든 구두가 아직 없어요`
          : `모든 구두 ${shoes.length}켤레`}
      </h2>
      <ul className="shop-product-grid">
        {shoes.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
