"use client";
import type { ProductView } from "@/lib/commerce";
import { storefrontText as text } from "@/lib/ui-text";

/** 구매 정보 아래로 이어지는 상세페이지. 관리자 상품 수정의 "상세페이지"에서 고치고, 비운 칸은 나오지 않는다. */
export function Story({ detail }: { detail: ProductView["detail"] }) {
  const { scenes, facts, table, madeToOrder, notice } = detail;
  if (
    !scenes.length &&
    !facts.length &&
    !table.rows.length &&
    !madeToOrder &&
    !notice
  )
    return null;
  return (
    <div className="shop-story">
      {scenes.length > 0 && (
        <div className="wh-parts">
          {scenes.map(({ image, title, text }, index) => (
            <section key={image.url + index}>
              <img
                src={image.url}
                width={image.width}
                height={image.height}
                alt={title}
                loading="lazy"
              />
              {title && <h2>{title}</h2>}
              {text && <p>{text}</p>}
            </section>
          ))}
        </div>
      )}
      <div className="wh-facts">
        {facts.length > 0 && (
          <section>
            <h2>상품 정보</h2>
            <dl>
              {facts.map(({ name, value }, index) => (
                <div key={index}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
        {table.rows.length > 0 && (
          <section>
            {table.title && <h2>{table.title}</h2>}
            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    {table.columns.map((name, index) => (
                      <th key={index} scope="col">
                        {name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map(([name, ...values], row) => (
                    <tr key={row}>
                      <th scope="row">{name}</th>
                      {values.map((value, index) => (
                        <td key={index}>{value}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {madeToOrder && (
          <section>
            <h2>{text.madeToOrder}</h2>
            <p>{madeToOrder.terms}</p>
          </section>
        )}
        {notice && <small>{notice}</small>}
      </div>
    </div>
  );
}
