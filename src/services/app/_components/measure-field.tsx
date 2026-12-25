"use client";
import { MinusIcon, PlusIcon } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";

const SMALLEST = 150;
const LARGEST = 400;

/** mm 를 적는 칸. 직접 적거나 양쪽 단추로 맞춘다. 다 적기 전의 숫자는 넘기지 않는다. */
export function MeasureField({
  label,
  start,
  step,
  value,
  onChange,
}: {
  label: string;
  /** 비어 있을 때 흐리게 보이고, 단추를 처음 누르면 들어가는 값. */
  start: number;
  step: number;
  value: number | null;
  onChange(value: number | null): void;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const move = (by: number) => {
    setDraft(null);
    onChange(
      value === null
        ? start
        : Math.min(LARGEST, Math.max(SMALLEST, value + by)),
    );
  };
  return (
    <div className="wh-measure">
      <label htmlFor={id}>{label}</label>
      <Button
        type="button"
        variant="plain"
        size="none"
        aria-label={`${label} 줄이기`}
        onClick={() => move(-step)}
      >
        <MinusIcon />
      </Button>
      <span>
        <Input
          bare
          id={id}
          inputMode="numeric"
          autoComplete="off"
          maxLength={3}
          placeholder={String(start)}
          value={draft ?? value ?? ""}
          onChange={(event) => {
            const text = event.target.value.replaceAll(/\D/g, "");
            const number = Number(text);
            setDraft(text);
            onChange(number >= SMALLEST && number <= LARGEST ? number : null);
          }}
          onBlur={() => setDraft(null)}
        />
        <small>mm</small>
      </span>
      <Button
        type="button"
        variant="plain"
        size="none"
        aria-label={`${label} 늘리기`}
        onClick={() => move(step)}
      >
        <PlusIcon />
      </Button>
    </div>
  );
}
