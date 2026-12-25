"use client";
import Link from "next/link";
import type { StorefrontView } from "@/lib/storefront";
import { storefrontText as text } from "@/lib/ui-text";

/** 가까이 찍은 밑창과 가죽. 네모난 사진을 틈 없이 붙인다. */
export function Closeups({
  closeups,
}: {
  closeups: StorefrontView["closeups"];
}) {
  if (!closeups.length) return null;
  return (
    <section className="wh-closeups" aria-label={text.closeups}>
      {closeups.map(({ image, title, href }, index) => (
        <Link key={image.url + index} href={href}>
          <img
            src={image.url}
            width={image.width}
            height={image.height}
            alt=""
            loading="lazy"
          />
          <span>{title}</span>
        </Link>
      ))}
    </section>
  );
}
