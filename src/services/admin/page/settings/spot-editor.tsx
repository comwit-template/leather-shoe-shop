"use client";
import { useState } from "react";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { TextField } from "@/lib/components/ui/text-field";
import { cn } from "@/lib/utils/cn";
import type { ImageAsset } from "@/lib/image";
import type { SpotInput } from "@/lib/storefront";
import { useAdminCatalog } from "@/services/admin/state/catalog";
import { ProductPicker } from "./product-picker";

const FIELDS = [
  ["x", "가운데 (%)", 0],
  ["y", "밑창 선 (%)", 0],
  ["width", "너비 (%)", 4],
] as const;
const round = (value: number) => Math.round(value * 10) / 10;

/** 배너 사진 속 구두와 상품을 잇는다. 구두를 고르고 사진에서 밑창이 닿는 곳을 누르면 자리가 옮겨진다. */
export function SpotEditor({
  label,
  image,
  spots,
  onChange,
}: {
  label: string;
  image: ImageAsset;
  spots: SpotInput[];
  onChange(spots: SpotInput[]): void;
}) {
  const [current, setCurrent] = useState(0);
  const [picking, setPicking] = useState(false);
  const products = useAdminCatalog(
    (s) =>
      s.list.load({ filter: s.filter, pageable: { page: s.page, limit: 20 } })
        .data.items,
  );
  const nameOf = (id: string, index: number) =>
    products.find((product) => product.id === id)?.name ?? `구두 ${index + 1}`;
  const update = (index: number, patch: Partial<SpotInput>) =>
    onChange(
      spots.map((spot, i) => (i === index ? { ...spot, ...patch } : spot)),
    );
  const spot = spots[current];
  return (
    <div className="space-y-3">
      <h4 className="text-body font-semibold">{label}</h4>
      <Button
        type="button"
        variant="plain"
        size="none"
        aria-label={`${label} 옮기기`}
        className={cn(
          "relative block w-full cursor-crosshair overflow-hidden",
          image.height > image.width ? "max-w-xs" : "max-w-xl",
        )}
        onClick={(event) => {
          if (!spot || !event.detail) return;
          const box = event.currentTarget.getBoundingClientRect();
          update(current, {
            x: round(((event.clientX - box.left) / box.width) * 100),
            y: round(((event.clientY - box.top) / box.height) * 100),
          });
        }}
      >
        <img
          src={image.url}
          width={image.width}
          height={image.height}
          alt=""
          className="h-auto w-full"
        />
        {spots.map(({ productId, x, y, width }, index) => (
          <span
            key={productId + index}
            aria-hidden="true"
            data-current={index === current || undefined}
            className="absolute border-t-2 border-white/70 pt-0.5 text-center text-[11px] text-white data-current:border-white data-current:font-semibold"
            style={{
              left: `${x - width / 2}%`,
              top: `${y}%`,
              width: `${width}%`,
            }}
          >
            {index + 1}
          </span>
        ))}
      </Button>
      <div className="flex flex-wrap gap-2">
        {spots.map(({ productId }, index) => (
          <Button
            key={productId + index}
            type="button"
            size="sm"
            variant={index === current ? "default" : "outline"}
            aria-pressed={index === current}
            onClick={() => setCurrent(index)}
          >
            {index + 1}. {nameOf(productId, index)}
          </Button>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          aria-pressed={picking}
          onClick={() => setPicking(!picking)}
        >
          구두 고르기
        </Button>
      </div>
      {spot && (
        <div className="grid max-w-xl grid-cols-3 gap-3">
          {FIELDS.map(([key, name, min]) => (
            <TextField key={key} label={name}>
              <Input
                type="number"
                step={0.1}
                min={min}
                max={100}
                value={spot[key]}
                onChange={(event) =>
                  update(current, { [key]: Number(event.target.value) })
                }
                required
              />
            </TextField>
          ))}
        </div>
      )}
      {picking && (
        <ProductPicker
          title={label}
          limit={8}
          selected={spots.map(({ productId }) => productId)}
          onChange={(ids) => {
            onChange(
              ids.map(
                (productId, index) =>
                  spots.find((entry) => entry.productId === productId) ?? {
                    productId,
                    x: Math.min(90, 10 + index * 18),
                    y: Math.max(20, 85 - index * 12),
                    width: 15,
                  },
              ),
            );
            setCurrent(Math.max(0, ids.length - 1));
          }}
        />
      )}
    </div>
  );
}
