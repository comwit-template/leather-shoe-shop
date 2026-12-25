"use client";
import { useEffect } from "react";
import { emptyFoot, suggestLast } from "@/lib/commerce";
import { useCatalog } from "@/services/app/state/catalog";
import { useHydrated } from "./use-hydrated";

/** 손님이 적은 발 치수와 그 치수로 찾은 틀. 치수표를 받을 때까지 기다린다. */
export function useFoot() {
  const hydrated = useHydrated();
  const { fitting, saved, actions } = useCatalog((s) => ({
    fitting: s.fitting.suspend(),
    saved: s.foot,
    actions: s.actions,
  }));
  // 저장해 둔 치수는 서버 화면을 이어받은 뒤에 쓴다. 목록처럼 늦게 이어받는 자리도 있어 자리마다 기다린다.
  useEffect(() => actions.loadFoot(), [actions]);
  const foot = hydrated ? saved : emptyFoot();
  return {
    fitting: fitting.data,
    foot,
    suggestion: suggestLast(foot, fitting.data),
    setFoot: actions.setFoot,
  };
}
