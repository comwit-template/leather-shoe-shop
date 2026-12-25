"use client";
import type { CartView } from "@/lib/commerce";
import { Checkbox } from "@/lib/components/ui/checkbox";
import { storefrontText as text } from "@/lib/ui-text";

/** 주문을 받고 만드는 구두가 있으면 교환·반품 기준을 주문 전에 보여 주고 동의를 받는다. */
export function MadeToOrderAgreement({ items }: Pick<CartView, "items">) {
  const made = items.filter((item) => item.madeToOrder);
  if (!made.length) return null;
  // 같은 기준은 한 번만 적는다.
  const terms = new Map<string, string[]>();
  for (const { name, madeToOrder } of made)
    terms.set(madeToOrder!.terms, [
      ...new Set([...(terms.get(madeToOrder!.terms) ?? []), name]),
    ]);
  return (
    <div className="wh-agree">
      <h2>{text.madeToOrder}</h2>
      {[...terms].map(([term, names]) => (
        <p key={term}>
          <b>{names.join(", ")}</b>
          <br />
          {term}
        </p>
      ))}
      <label>
        <Checkbox name="agreed" required />
        {text.madeToOrderAgree}
      </label>
    </div>
  );
}
