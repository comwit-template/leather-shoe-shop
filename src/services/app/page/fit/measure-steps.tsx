"use client";
import { storefrontText as text } from "@/lib/ui-text";
import { useCatalog } from "@/services/app/state/catalog";

/** 발 재는 순서. 사진과 글은 관리자에서 고친다. */
export function MeasureSteps() {
  const { steps } = useCatalog((s) => s.fitting.suspend()).data;
  if (!steps.length) return null;
  return (
    <section className="wh-section" id="measure">
      <h2>{text.measure}</h2>
      <ol className="wh-steps">
        {steps.map(({ image, title, text }, index) => (
          <li key={image.url + index}>
            <img
              src={image.url}
              width={image.width}
              height={image.height}
              alt=""
              loading="lazy"
            />
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
