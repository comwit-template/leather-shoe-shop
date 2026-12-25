"use client";
import { Trash2 } from "lucide-react";
import { fittingSchema, type Fitting } from "@/lib/commerce";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { TextField } from "@/lib/components/ui/text-field";
import { ImageField } from "@/services/admin/_components";
import { CardText, PhotoCards } from "./photo-cards-editor";

type Row = Fitting["rows"][number];

/** 틀과 치수표. 고친 값으로 손님 화면의 틀 찾기가 바로 다시 셈한다. */
export function FittingEditor({
  fitting,
  onChange,
}: {
  fitting: Fitting;
  onChange(fitting: Fitting): void;
}) {
  const { lasts, rows } = fitting;
  const update = (patch: Partial<Fitting>) =>
    onChange({ ...fitting, ...patch });
  const updateRow = (index: number, patch: Partial<Row>) =>
    update({
      rows: rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    });
  const problem = fittingSchema.safeParse(fitting).error?.issues[0]?.message;
  const cell = (label: string, value: number, change: (n: number) => void) => (
    <Input
      type="number"
      aria-label={label}
      value={value}
      onChange={(event) => change(Number(event.target.value))}
      required
    />
  );
  return (
    <section className="space-y-4">
      <h3 className="text-title-md">틀과 치수표</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        <TextField
          label="치수 옵션 이름"
          helperText="상품 옵션 이름과 같게 적으세요."
        >
          <Input
            value={fitting.sizeOption}
            maxLength={30}
            onChange={(event) => update({ sizeOption: event.target.value })}
          />
        </TextField>
        <TextField
          label="틀 옵션 이름"
          helperText="상품 옵션 이름과 같게 적으세요."
        >
          <Input
            value={fitting.lastOption}
            maxLength={30}
            onChange={(event) => update({ lastOption: event.target.value })}
          />
        </TextField>
        <TextField
          label="운동화와의 차이 (mm)"
          helperText="운동화를 구두보다 얼마나 크게 신는지 적으세요."
        >
          <Input
            type="number"
            min={0}
            max={20}
            value={fitting.sneakerGap}
            onChange={(event) =>
              update({ sneakerGap: Number(event.target.value) })
            }
          />
        </TextField>
      </div>
      {lasts.map((last, index) => (
        <div
          key={last.id}
          className="grid items-start gap-3 sm:grid-cols-[1fr_2fr_auto]"
        >
          <TextField
            label={`틀 ${index + 1} 이름`}
            helperText="상품 옵션 값과 같게 적으세요."
          >
            <Input
              value={last.name}
              maxLength={20}
              onChange={(event) =>
                update({
                  lasts: lasts.map((item, i) =>
                    i === index ? { ...item, name: event.target.value } : item,
                  ),
                })
              }
            />
          </TextField>
          <TextField label={`틀 ${index + 1} 설명`}>
            <Input
              value={last.text}
              maxLength={80}
              onChange={(event) =>
                update({
                  lasts: lasts.map((item, i) =>
                    i === index ? { ...item, text: event.target.value } : item,
                  ),
                })
              }
            />
          </TextField>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label={`${last.name} 빼기`}
            className="sm:mt-6"
            disabled={lasts.length === 1}
            onClick={() =>
              update({
                lasts: lasts.filter((_, i) => i !== index),
                rows: rows.map((row) => ({
                  ...row,
                  girths: row.girths.filter((_, i) => i !== index),
                })),
              })
            }
          >
            <Trash2 />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={lasts.length >= 5}
        onClick={() => {
          const taken = lasts.map(({ id }) => id);
          const id = [1, 2, 3, 4, 5]
            .map((n) => `last-${n}`)
            .find((name) => !taken.includes(name))!;
          update({
            lasts: [...lasts, { id, name: "새 틀", text: "" }],
            rows: rows.map((row) => ({
              ...row,
              girths: [...row.girths, row.girths[row.girths.length - 1] + 8],
            })),
          });
        }}
      >
        더 넓은 틀 더하기
      </Button>
      <div className="overflow-x-auto">
        <table className="w-full min-w-xl text-body-sm">
          <thead>
            <tr className="text-left">
              <th scope="col" className="pb-2 font-semibold">
                치수
              </th>
              <th scope="col" className="pb-2 font-semibold">
                가장 긴 발길이
              </th>
              {lasts.map(({ id, name }) => (
                <th key={id} scope="col" className="pb-2 font-semibold">
                  {name} 발볼 둘레
                </th>
              ))}
              <th scope="col" className="sr-only">
                지우기
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                <td className="py-1 pr-2">
                  {cell(`${index + 1}번째 줄 치수`, row.size, (size) =>
                    updateRow(index, { size }),
                  )}
                </td>
                <td className="py-1 pr-2">
                  {cell(`${row.size} 발길이`, row.length, (length) =>
                    updateRow(index, { length }),
                  )}
                </td>
                {lasts.map(({ id, name }, i) => (
                  <td key={id} className="py-1 pr-2">
                    {cell(
                      `${row.size} ${name} 발볼 둘레`,
                      row.girths[i] ?? 0,
                      (girth) =>
                        updateRow(index, {
                          girths: lasts.map((_, n) =>
                            n === i ? girth : (row.girths[n] ?? 0),
                          ),
                        }),
                    )}
                  </td>
                ))}
                <td>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={`${row.size} 줄 지우기`}
                    disabled={rows.length === 1}
                    onClick={() =>
                      update({ rows: rows.filter((_, i) => i !== index) })
                    }
                  >
                    <Trash2 />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-body-sm text-muted-foreground">
        발볼 둘레는 그 틀이 감당하는 가장 큰 값입니다. 단위는 mm입니다.
      </p>
      {problem && <Alert tone="destructive">{problem}</Alert>}
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={rows.length >= 40}
        onClick={() => {
          const last = rows[rows.length - 1];
          update({
            rows: [
              ...rows,
              {
                size: last.size + 5,
                length: last.length + 5,
                girths: last.girths.map((girth) => girth + 3),
              },
            ],
          });
        }}
      >
        큰 치수 한 줄 더하기
      </Button>
      <div className="flex items-end gap-3">
        {fitting.image && (
          <img
            src={fitting.image.thumb ?? fitting.image.url}
            width={fitting.image.width}
            height={fitting.image.height}
            alt="구두 틀 사진"
            className="h-28 w-auto"
          />
        )}
        <ImageField
          label={fitting.image ? "틀 사진 바꾸기" : "틀 사진"}
          helperText="틀을 왼쪽부터 좁은 순서로 놓고 위에서 찍은 1:1 사진입니다."
          onImage={(image) => update({ image })}
        />
      </div>
      <h3 className="text-title-md">발 재는 순서</h3>
      <PhotoCards
        label="재는 순서"
        helperText="네모난 1:1 사진을 올리세요. 최대 6장입니다."
        max={6}
        items={fitting.steps}
        create={(image) => ({ image, title: "", text: "" })}
        onChange={(steps) => update({ steps })}
      >
        {(item, index, change) => (
          <CardText
            label={`재는 순서 ${index + 1} 글`}
            max={160}
            value={item.text}
            onChange={(text) => change({ text })}
          />
        )}
      </PhotoCards>
    </section>
  );
}
