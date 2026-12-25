"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { storefrontText as text } from "@/lib/ui-text";
import { GirthScale } from "./girth-scale";
import { MeasureField } from "./measure-field";
import { useFoot } from "./use-foot";

/** 발볼로 틀 찾기. 적는 대로 자가 움직이고, 맞는 틀이 사진에서 밝아진다. */
export function LastFinder({
  title,
  children,
}: {
  title: ReactNode;
  /** 맞는 틀을 찾은 뒤에 이어지는 길. */
  children?: ReactNode;
}) {
  const { fitting, foot, suggestion, setFoot } = useFoot();
  const { size, last, also, message, notes } = suggestion;
  return (
    <section className="wh-finder" aria-label={text.fit}>
      {fitting.image && (
        <figure className="wh-lasts" data-picked={last ? "" : undefined}>
          <img
            src={fitting.image.url}
            width={fitting.image.width}
            height={fitting.image.height}
            alt="위에서 본 구두 틀"
          />
          <figcaption>
            {fitting.lasts.map(({ id, name, text }) => (
              <span key={id} data-current={id === last?.id || undefined}>
                <b>{name}</b>
                <small>{text}</small>
              </span>
            ))}
          </figcaption>
        </figure>
      )}
      <div className="wh-finder-panel">
        {title}
        <div className="wh-measures">
          <MeasureField
            label="평소 신는 운동화"
            start={255}
            step={5}
            value={foot.sneaker}
            onChange={(sneaker) => setFoot({ sneaker })}
          />
          <MeasureField
            label="발길이"
            start={250}
            step={1}
            value={foot.length}
            onChange={(length) => setFoot({ length })}
          />
          <MeasureField
            label="발볼 둘레"
            start={245}
            step={1}
            value={foot.girth}
            onChange={(girth) => setFoot({ girth })}
          />
        </div>
        <GirthScale
          fitting={fitting}
          size={size}
          girth={foot.girth}
          lastId={last?.id}
        />
        <div className="wh-result" role="status">
          {size && last ? (
            <p className="wh-result-size">
              {last.name} <b>{size}</b>
            </p>
          ) : null}
          <p>
            {message}
            {also && ` ${also}도 함께 신어 보세요.`}
          </p>
          {notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
          <small>{text.fitNote}</small>
        </div>
        <p className="wh-finder-links">{children}</p>
      </div>
    </section>
  );
}

/** 그 틀로 만든 구두만 모은 목록으로 간다. */
export function LastLink() {
  const { suggestion } = useFoot();
  return suggestion.last ? (
    <Link href={`/products?last=${suggestion.last.id}`} className="wh-link">
      {suggestion.last.name}로 만든 구두
    </Link>
  ) : null;
}
