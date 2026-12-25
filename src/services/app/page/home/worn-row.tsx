"use client";
import Link from "next/link";
import type { StorefrontView } from "@/lib/storefront";
import { storefrontText as text } from "@/lib/ui-text";

/** 신은 발. 계단처럼 한 장씩 조금 올라가고, 사진 속 구두로 이어진다. */
export function WornRow({ looks }: { looks: StorefrontView["looks"] }) {
  if (!looks.length) return null;
  return (
    <section className="wh-worn" aria-label={text.looks}>
      {looks.map(({ image, title, products }, index) => (
        <figure key={image.url + index}>
          <img
            src={image.url}
            width={image.width}
            height={image.height}
            alt={title}
            loading="lazy"
          />
          <figcaption>
            {products.map((product) => (
              <Link key={product.id} href={`/products/${product.id}`}>
                {product.name} <span>{product.priceLabel}</span>
              </Link>
            ))}
          </figcaption>
        </figure>
      ))}
    </section>
  );
}
