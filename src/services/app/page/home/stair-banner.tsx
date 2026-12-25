"use client";
import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { Button } from "@/lib/components/ui/button";
import type { Spot, StorefrontView } from "@/lib/storefront";
import { storefrontText as text } from "@/lib/ui-text";

/**
 * 계단 배너. 단마다 놓인 구두 아래에 이름과 값이 붙고, 누르면 그 구두로 간다.
 * 넘기면 다른 계단과 다음 켤레가 나온다. 사진과 자리는 관리자에서 고친다.
 */
export function StairBanner({
  name,
  banners,
}: {
  name: string;
  banners: StorefrontView["banners"];
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const current = Math.min(index, banners.length - 1);
  const move = (by: number) =>
    setIndex((current + by + banners.length) % banners.length);
  return (
    <section
      aria-label={text.banners}
      className="wh-hero"
      onTouchStart={({ touches }) => {
        start.current = { x: touches[0].clientX, y: touches[0].clientY };
      }}
      onTouchEnd={({ changedTouches }) => {
        if (!start.current || banners.length < 2) return;
        const x = changedTouches[0].clientX - start.current.x;
        const y = changedTouches[0].clientY - start.current.y;
        if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.5)
          move(x < 0 ? 1 : -1);
      }}
    >
      {banners.map((banner, i) => (
        <div
          key={banner.image.url + i}
          className="wh-stairs"
          data-current={i === current || undefined}
          inert={i !== current}
          style={{ background: banner.color }}
        >
          <picture>
            {banner.mobileImage && (
              <source
                media="(max-width: 768px)"
                srcSet={banner.mobileImage.url}
                width={banner.mobileImage.width}
                height={banner.mobileImage.height}
              />
            )}
            <img
              src={banner.image.url}
              width={banner.image.width}
              height={banner.image.height}
              alt={banner.alt}
              fetchPriority={i === 0 ? "high" : "low"}
            />
          </picture>
          {banner.spots.length ? (
            <>
              <Spots spots={banner.spots} shape="wide" />
              <Spots spots={banner.mobileSpots} shape="tall" />
            </>
          ) : (
            <Link
              href={banner.href}
              className="wh-stairs-link"
              aria-label={banner.alt}
            />
          )}
        </div>
      ))}
      <h1>{name}</h1>
      {banners.length > 1 && (
        <div className="wh-hero-nav">
          <Button
            variant="plain"
            size="none"
            aria-label={text.previousBanner}
            onClick={() => move(-1)}
          >
            <ArrowLeftIcon />
          </Button>
          <span aria-live="polite">
            {current + 1} / {banners.length}
          </span>
          <Button
            variant="plain"
            size="none"
            aria-label={text.nextBanner}
            onClick={() => move(1)}
          >
            <ArrowRightIcon />
          </Button>
        </div>
      )}
    </section>
  );
}

function Spots({ spots, shape }: { spots: Spot[]; shape: "wide" | "tall" }) {
  return (
    <ul className="wh-spots" data-shape={shape}>
      {spots.map(({ product, x, y, width }, index) => (
        <li
          key={product.id + index}
          style={
            {
              left: `${x - width / 2}%`,
              top: `${y}%`,
              width: `${width}%`,
              "--step": index,
            } as CSSProperties
          }
        >
          <Link href={`/products/${product.id}`}>
            <b>{product.name}</b>
            <span>{product.priceLabel}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
