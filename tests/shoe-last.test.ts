import { describe, expect, it } from "vitest";
import {
  defaultFitting,
  emptyFoot,
  fittingSchema,
  lastsOf,
  suggestLast,
  type Fitting,
  type Foot,
} from "@/lib/commerce";

// 가게가 치수표를 바꿔도 셈이 맞는지 보도록 표를 따로 둔다.
const fitting: Fitting = {
  ...defaultFitting(),
  sneakerGap: 5,
  lasts: [
    { id: "narrow", name: "좁은 틀", text: "" },
    { id: "regular", name: "보통 틀", text: "" },
    { id: "wide", name: "넓은 틀", text: "" },
  ],
  rows: [
    { size: 250, length: 250, girths: [240, 248, 256] },
    { size: 255, length: 255, girths: [243, 251, 259] },
    { size: 260, length: 260, girths: [246, 254, 262] },
  ],
};
const suggest = (foot: Partial<Foot>) =>
  suggestLast({ ...emptyFoot(), ...foot }, fitting);

describe("size", () => {
  it.each([
    [250, 250],
    [250.5, 255],
    [255, 255],
    [241, 250],
  ])("rounds a %s mm foot up to size %s", (length, size) => {
    expect(suggest({ length }).size).toBe(size);
  });

  it("falls back to the sneaker size minus the gap", () => {
    const result = suggest({ sneaker: 260 });
    expect(result).toMatchObject({ size: 255, last: null, also: null });
    expect(result.message).toContain("255");
  });

  it("offers the neighbouring size when the sneakers point one step away", () => {
    expect(suggest({ sneaker: 265, length: 255 })).toMatchObject({
      size: 255,
      also: 260,
    });
    expect(suggest({ sneaker: 260, length: 255 }).also).toBeNull();
  });

  it("asks to measure again when sneakers and foot disagree a lot", () => {
    expect(suggest({ sneaker: 275, length: 250 })).toMatchObject({
      size: 250,
      also: null,
      notes: [expect.stringContaining("한 번 더")],
    });
    expect(suggest({ sneaker: 255, length: 250 }).notes).toEqual([]);
  });

  it("does not make up a size outside the table", () => {
    expect(suggest({ length: 240, girth: 240 })).toMatchObject({
      size: null,
      last: null,
    });
    expect(suggest({ length: 261, girth: 240 })).toMatchObject({
      size: null,
      last: null,
    });
    expect(suggest({ girth: 240 }).size).toBeNull();
  });
});

describe("last", () => {
  it.each([
    [243, "narrow"],
    [244, "regular"],
    [251, "regular"],
    [252, "wide"],
    [259, "wide"],
  ])("puts a %s mm girth at size 255 on the %s last", (girth, id) => {
    expect(suggest({ length: 253, girth })).toMatchObject({
      size: 255,
      last: { id },
    });
  });

  it("goes one size up when only the next size is wide enough", () => {
    expect(suggest({ length: 255, girth: 262 })).toMatchObject({
      size: 260,
      last: { id: "wide" },
      notes: [expect.stringContaining("한 사이즈 크게")],
    });
  });

  it("suggests no last when the foot is wider than every last", () => {
    expect(suggest({ length: 255, girth: 270 })).toMatchObject({
      size: 255,
      last: null,
      message: expect.stringContaining("추천 범위를 넘습니다"),
    });
    // 가장 큰 치수에서는 올릴 자리가 없다.
    expect(suggest({ length: 260, girth: 263 }).last).toBeNull();
  });

  it("warns when even the narrowest last will be loose", () => {
    expect(suggest({ length: 255, girth: 230 })).toMatchObject({
      last: { id: "narrow" },
      notes: [expect.stringContaining("옆이 남을")],
    });
    expect(suggest({ length: 255, girth: 231 }).notes).toEqual([]);
  });

  it("never talks about pain or correction", () => {
    for (const girth of [200, 243, 251, 262, 300])
      for (const length of [230, 253, 260, 300]) {
        const { message, notes } = suggest({ length, girth, sneaker: 280 });
        expect([message, ...notes].join()).not.toMatch(/통증|교정|치료|건강/);
      }
  });
});

it("reads the lasts of a shoe from its options in table order", () => {
  const sku = (value: string, active = true) => ({
    active,
    options: [{ name: "발볼", value }],
  });
  const product = {
    skus: [sku("넓은 틀"), sku("좁은 틀"), sku("보통 틀", false)],
  } as Parameters<typeof lastsOf>[0];
  expect(lastsOf(product, fitting).map(({ id }) => id)).toEqual([
    "narrow",
    "wide",
  ]);
  expect(lastsOf(product, { ...fitting, lastOption: "다른 이름" })).toEqual([]);
});

it("rejects a table that would break the suggestion", () => {
  expect(fittingSchema.safeParse(defaultFitting()).success).toBe(true);
  expect(fittingSchema.safeParse(fitting).success).toBe(true);
  const [first, second] = fitting.rows;
  for (const rows of [
    [],
    [second, first],
    [{ ...first, girths: [240, 248] }],
    [{ ...first, girths: [248, 240, 256] }],
    [first, { ...second, length: first.length }],
  ])
    expect(fittingSchema.safeParse({ ...fitting, rows }).success).toBe(false);
});
