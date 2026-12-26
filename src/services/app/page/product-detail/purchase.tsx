"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { ProductView, SkuView } from "@/lib/commerce";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/lib/components/ui/bottom-sheet";
import { QuantityStepper } from "@/services/app/_components/quantity-stepper";
import { useFoot } from "@/services/app/_components/use-foot";

const buyable = (sku: SkuView) => sku.active && sku.available > 0;
type Choice = Record<string, string>;
const matches = (sku: SkuView, choice: Choice) =>
  sku.options.every(
    ({ name, value }) => !choice[name] || choice[name] === value,
  );

/** 옵션 이름마다 고를 수 있는 값. 치수처럼 숫자뿐이면 작은 것부터 놓는다. */
function axesOf(product: ProductView, lasts: string[]) {
  const axes = new Map<string, string[]>();
  for (const { name, value } of product.skus.flatMap((sku) => sku.options)) {
    const values = axes.get(name) ?? [];
    if (!values.includes(value)) axes.set(name, [...values, value]);
  }
  return [...axes].map(([name, values]) => ({
    name,
    values: values.every((value) => /^\d+$/.test(value))
      ? values.toSorted((a, b) => Number(a) - Number(b))
      : values.toSorted((a, b) => lasts.indexOf(a) - lasts.indexOf(b)),
  }));
}

export function Purchase({
  product,
  mobile,
  onSelect,
}: {
  product: ProductView;
  mobile: boolean;
  onSelect?(sku: SkuView): void;
}) {
  const router = useRouter();
  const { fitting, suggestion } = useFoot();
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<Choice>({});
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const me = useUser((s) => s.me.data);

  const axes = axesOf(
    product,
    fitting.lasts.map(({ name }) => name),
  );
  const optionLabel = ({ name }: { name: string }) =>
    name === fitting.sizeOption && name === "치수" ? "사이즈" : name;
  const { size, last } = suggestion;
  const has = (name: string, value: string) =>
    axes.some((axis) => axis.name === name && axis.values.includes(value));
  // 발 치수를 적어 둔 손님에게는 맞는 틀과 치수를 골라 둔 채로 시작한다.
  const mine: Choice = {};
  if (last && has(fitting.lastOption, last.name)) {
    mine[fitting.lastOption] = last.name;
    if (size && has(fitting.sizeOption, String(size)))
      mine[fitting.sizeOption] = String(size);
  }
  // 값이 하나뿐인 옵션은 고를 것이 없다.
  const only: Choice = Object.fromEntries(
    axes.flatMap(({ name, values }) =>
      values.length === 1 ? [[name, values[0]]] : [],
    ),
  );
  const choice = { ...mine, ...only, ...picked };
  const missing = axes.filter(({ name }) => !choice[name]);
  const sku = missing.length
    ? undefined
    : product.skus.find((item) => matches(item, choice));

  const canBuy = product.skus.some(buyable);
  const most = sku ? Math.min(99, sku.available) : 1;
  const blocked =
    !sku || !buyable(sku) || cart.busy || quantity < 1 || quantity > most;

  async function submit(buy: boolean) {
    if (!sku || blocked) return;
    if (await cart.actions.add(sku.id, quantity)) {
      setAdded(true);
      setOpen(false);
      if (buy) router.push("/cart");
    }
  }
  const options = (
    <div className="shop-options">
      {axes.map(({ name, values }) => (
        <fieldset key={name} disabled={cart.busy}>
          <legend>{optionLabel({ name })}</legend>
          <div
            className="wh-options"
            data-numbers={
              values.every((value) => /^\d+$/.test(value)) || undefined
            }
          >
            {values.map((value) => {
              const swatch = product.detail.swatches.find(
                (entry) => entry.value === value,
              );
              const available = product.skus.some(
                (item) =>
                  buyable(item) && matches(item, { ...choice, [name]: value }),
              );
              return (
                <Button
                  key={value}
                  variant="plain"
                  size="none"
                  aria-pressed={choice[name] === value}
                  disabled={!available && choice[name] !== value}
                  aria-label={available ? undefined : `${value} 품절`}
                  onClick={() => {
                    const next = { ...choice, [name]: value };
                    setPicked(next);
                    setQuantity(1);
                    setAdded(false);
                    const found = product.skus.find((item) =>
                      matches(item, next),
                    );
                    if (found) onSelect?.(found);
                  }}
                >
                  {swatch?.color && (
                    <i
                      aria-hidden="true"
                      style={{ background: swatch.color }}
                    />
                  )}
                  {value}
                </Button>
              );
            })}
          </div>
        </fieldset>
      ))}
      {axes.some(({ name }) => name === fitting.lastOption) && (
        <p className="wh-hint">
          {!last
            ? "발길이와 발볼 둘레로 사이즈를 추천합니다. "
            : has(fitting.lastOption, last.name)
              ? `추천 옵션은 ${last.name} ${size}입니다. `
              : `이 구두는 추천한 ${last.name}으로 만들지 않습니다. `}
          <Link href="/fit">{last ? "치수 다시 입력" : "사이즈 찾기"}</Link>
        </p>
      )}
      <div className="wh-quantity">
        수량
        <QuantityStepper
          label={product.name}
          value={quantity}
          max={most}
          disabled={!sku || cart.busy}
          onChange={setQuantity}
        />
      </div>
      {sku && !buyable(sku) && (
        <p className="wh-hint" role="status">
          {sku.optionLabel} 품절입니다.
        </p>
      )}
      {cart.error && <Alert tone="destructive">{cart.error}</Alert>}
      {added && !mobile && <Added />}
      {!me ? (
        <Button asChild>
          <Link href="/login">로그인하기</Link>
        </Button>
      ) : (
        <div className="shop-purchase-actions">
          <Button
            variant="outline"
            disabled={blocked}
            onClick={() => void submit(false)}
          >
            담기
          </Button>
          <Button disabled={blocked} onClick={() => void submit(true)}>
            {missing.length && canBuy
              ? `${missing.map(optionLabel).join("·")} 고르기`
              : "담고 장바구니로 이동"}
          </Button>
        </div>
      )}
    </div>
  );
  return mobile ? (
    <>
      <div className="shop-buy-bar">
        {added ? <Added /> : <span>{product.priceLabel}</span>}
        <Button disabled={!canBuy} onClick={() => setOpen(true)}>
          {!canBuy
            ? "품절"
            : product.skus.length > 1
              ? `${axes.map(optionLabel).join("·")} 고르기`
              : "수량 선택"}
        </Button>
      </div>
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>{product.name}</BottomSheetTitle>
          </BottomSheetHeader>
          <div className="min-h-0 overflow-y-auto px-5 pb-6">{options}</div>
        </BottomSheetContent>
      </BottomSheet>
    </>
  ) : (
    options
  );
}

function Added() {
  return (
    <p role="status" className="wh-added">
      담았습니다. <Link href="/cart">장바구니 보기</Link>
    </p>
  );
}
