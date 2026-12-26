"use client";
import type { Fitting } from "@/lib/commerce";

/** 가장 좁은 틀 앞과 가장 넓은 틀 뒤로 더 그리는 길이(mm). */
const LEAD = 12;
const TAIL = 6;

/** 그 치수에서 틀마다 감당하는 발볼 둘레를 자로 그리고, 손님의 둘레를 눈금 위에 세운다. */
export function GirthScale({
  fitting,
  size,
  girth,
  lastId,
}: {
  fitting: Fitting;
  size: number | null;
  girth: number | null;
  lastId: string | undefined;
}) {
  const { rows, lasts } = fitting;
  const row =
    rows.find((entry) => entry.size === size) ??
    rows[Math.floor(rows.length / 2)];
  const from = row.girths[0] - LEAD;
  const to = row.girths[row.girths.length - 1] + TAIL;
  const at = (value: number) =>
    Math.min(100, Math.max(0, ((value - from) / (to - from)) * 100));
  return (
    <div
      className="wh-scale"
      role="img"
      aria-label={`${row.size} 사이즈의 발볼 둘레. ${lasts
        .map(({ name }, index) => `${name} ${row.girths[index]}mm까지`)
        .join(", ")}`}
    >
      {lasts.map(({ id, name }, index) => {
        const start = index ? row.girths[index - 1] : from;
        return (
          <span
            key={id}
            data-current={id === lastId || undefined}
            style={{
              left: `${at(start)}%`,
              width: `${at(row.girths[index]) - at(start)}%`,
            }}
          >
            <b>{name}</b>
            <small>{row.girths[index]}</small>
          </span>
        );
      })}
      <i
        style={{ left: `${at(girth ?? from)}%` }}
        data-empty={girth === null || undefined}
      >
        {girth}
      </i>
    </div>
  );
}
