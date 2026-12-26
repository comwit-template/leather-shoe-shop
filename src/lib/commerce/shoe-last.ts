import { z } from "zod";
import { imageSchema } from "./image";
import type { ProductView } from "./types";

const mm = (min: number, max: number) => z.number().min(min).max(max);

/**
 * 구두 틀과 치수표. 홈 콘텐츠와 함께 저장하고 관리자 "틀과 치수표"에서 고친다.
 * `rows` 의 `girths` 는 `lasts` 와 같은 순서이고, 그 틀이 감당하는 발볼 둘레의 끝값(mm)이다.
 */
export const fittingSchema = z
  .object({
    /** SKU 옵션 이름. 상품의 옵션 이름과 같아야 목록과 상세가 이어진다. */
    sizeOption: z.string().trim().min(1).max(30),
    lastOption: z.string().trim().min(1).max(30),
    /** 운동화를 구두보다 얼마나 크게 신는지(mm). */
    sneakerGap: mm(0, 20),
    lasts: z
      .array(
        z.object({
          /** 주소에 쓰는 이름. */
          id: z
            .string()
            .regex(/^[a-z0-9-]+$/)
            .max(30),
          /** SKU 옵션 값과 같다. */
          name: z.string().trim().min(1).max(20),
          text: z.string().trim().max(80).default(""),
        }),
      )
      .min(1)
      .max(5),
    rows: z
      .array(
        z.object({
          size: mm(150, 350),
          /** 이 치수가 맞는 가장 긴 발길이. */
          length: mm(150, 350),
          girths: z.array(mm(150, 400)).max(5),
        }),
      )
      .min(1)
      .max(40),
    /** 틀을 나란히 놓고 위에서 찍은 사진. 왼쪽부터 `lasts` 순서다. */
    image: imageSchema.nullable().default(null),
    /** 발 재는 순서. */
    steps: z
      .array(
        z.object({
          image: imageSchema,
          title: z.string().trim().min(1).max(40),
          text: z.string().trim().max(160).default(""),
        }),
      )
      .max(6)
      .default([]),
  })
  .superRefine(({ lasts, rows }, ctx) => {
    const issue = (message: string) =>
      ctx.addIssue({ code: "custom", path: ["rows"], message });
    if (new Set(lasts.map(({ id }) => id)).size !== lasts.length)
      issue("틀의 주소 이름이 겹쳐요.");
    rows.forEach((row, index) => {
      const before = rows[index - 1];
      if (row.girths.length !== lasts.length)
        issue(`${row.size} 줄에 틀마다 발볼 둘레를 적어 주세요.`);
      if (row.girths.some((girth, i) => i > 0 && girth <= row.girths[i - 1]))
        issue(`${row.size} 줄의 발볼 둘레는 넓은 틀로 갈수록 커야 해요.`);
      if (before && (row.size <= before.size || row.length <= before.length))
        issue(`${row.size} 줄은 앞줄보다 커야 해요.`);
    });
  });
export type Fitting = z.infer<typeof fittingSchema>;
export type ShoeLast = Fitting["lasts"][number];

/** 처음 쓰는 치수표. 치수 5mm마다 발볼 둘레가 3mm씩 늘어난다. 가게의 틀에 맞게 관리자에서 고친다. */
export const defaultFitting = (): Fitting => ({
  sizeOption: "치수",
  lastOption: "발볼",
  sneakerGap: 5,
  lasts: [
    { id: "narrow", name: "좁은 틀", text: "발등과 옆이 가볍게 붙어요." },
    { id: "regular", name: "보통 틀", text: "가장 많은 구두에 쓰는 틀이에요." },
    { id: "wide", name: "넓은 틀", text: "앞쪽에 폭을 더 두었어요." },
  ],
  rows: Array.from({ length: 11 }, (_, index) => {
    const size = 230 + index * 5;
    const narrow = 228 + index * 3;
    return { size, length: size, girths: [narrow, narrow + 8, narrow + 16] };
  }),
  image: null,
  steps: [],
});

/** 손님이 적은 발 치수(mm). 안 적은 칸은 null. */
export type Foot = {
  sneaker: number | null;
  length: number | null;
  girth: number | null;
};
export const emptyFoot = (): Foot => ({
  sneaker: null,
  length: null,
  girth: null,
});

export type LastSuggestion = {
  /** 어림한 치수. 표에 없으면 null. */
  size: number | null;
  last: ShoeLast | null;
  /** 함께 신어 볼 치수. */
  also: number | null;
  /** 화면에 그대로 쓰는 한 문장. */
  message: string;
  /** 다시 재 보라는 말처럼 덧붙이는 문장. */
  notes: string[];
};

const REMEASURE = 10;
/** 가장 좁은 틀보다 이만큼 더 좁으면 발이 남는다고 본다. */
const LOOSE = 12;

/**
 * 발길이로 치수를, 그 치수의 발볼 둘레로 틀을 고른다. 발길이를 안 적었으면 운동화 치수에서 어림한다.
 * 넓은 틀로도 모자라면 한 치수 위를 보고, 그래도 모자라면 틀을 권하지 않는다.
 */
export function suggestLast(foot: Foot, fitting: Fitting): LastSuggestion {
  const { rows, lasts, sneakerGap } = fitting;
  const nothing = (message: string, notes: string[] = []): LastSuggestion => ({
    size: null,
    last: null,
    also: null,
    message,
    notes,
  });
  const fromSneaker = foot.sneaker === null ? null : foot.sneaker - sneakerGap;
  const length = foot.length ?? fromSneaker;
  if (length === null)
    return nothing("발길이나 평소 신는 운동화 사이즈를 입력해 주세요.");
  if (length <= rows[0].length - REMEASURE)
    return nothing(`가장 작은 사이즈는 ${rows[0].size}입니다.`);
  let at = rows.findIndex((row) => row.length >= length);
  if (at < 0) return nothing(`가장 큰 사이즈는 ${rows.at(-1)!.size}입니다.`);

  const notes: string[] = [];
  if (
    foot.length !== null &&
    fromSneaker !== null &&
    Math.abs(fromSneaker - rows[at].size) >= REMEASURE
  )
    notes.push(
      "운동화 기준 추천과 차이가 큽니다. 발길이를 한 번 더 재 보세요.",
    );

  if (foot.girth === null) {
    const { size } = rows[at];
    return {
      size,
      last: null,
      also: also(size),
      message: `추천 사이즈는 ${size}입니다. 발볼 둘레를 입력하면 구두 틀도 추천합니다.`,
      notes,
    };
  }
  const { girth } = foot;
  const lastAt = (row: number) =>
    rows[row]?.girths.findIndex((most) => most >= girth) ?? -1;
  let pick = lastAt(at);
  if (pick < 0 && lastAt(at + 1) >= 0) {
    at += 1;
    pick = lastAt(at);
    notes.push("발볼에 맞춰 한 사이즈 크게 추천합니다.");
  }
  const { size, girths } = rows[at];
  if (pick < 0)
    return {
      size,
      last: null,
      also: null,
      message:
        "입력한 발볼 둘레가 추천 범위를 넘습니다. 주문 전에 문의해 주세요.",
      notes,
    };
  if (girth < girths[0] - LOOSE)
    notes.push("가장 좁은 틀도 발 옆이 남을 수 있습니다.");
  const last = lasts[pick];
  return {
    size,
    last,
    also: also(size),
    message:
      foot.length === null
        ? "운동화 사이즈와 발볼 둘레를 기준으로 추천합니다."
        : "발길이와 발볼 둘레를 기준으로 추천합니다.",
    notes,
  };

  /** 운동화 치수로 어림한 값이 한 치수 옆이면 함께 권한다. */
  function also(size: number) {
    const near =
      fromSneaker === null
        ? undefined
        : rows.find((row) => row.size >= fromSneaker);
    return near && near.size !== size && Math.abs(near.size - size) <= 5
      ? near.size
      : null;
  }
}

/** 이 구두를 만드는 틀. SKU 옵션에서 찾으므로 따로 적지 않는다. */
export const lastsOf = (
  product: Pick<ProductView, "skus">,
  { lasts, lastOption }: Fitting,
): ShoeLast[] =>
  lasts.filter(({ name }) =>
    product.skus.some(
      (sku) =>
        sku.active &&
        sku.options.some(
          (option) => option.name === lastOption && option.value === name,
        ),
    ),
  );
