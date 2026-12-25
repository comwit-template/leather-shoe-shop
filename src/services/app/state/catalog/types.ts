import type { StorefrontView } from "@/lib/storefront";
import type { Query } from "@comwit/state";
import type { PageRequest, Pageable } from "@/server/repository/types";
import type {
  Fitting,
  Foot,
  ListFilter,
  ProductView,
  OrderView,
  ShipmentInput,
  RefundInput,
  StockInput,
  MovementView,
  CategoryView,
} from "@/lib/commerce";
export type * from "@/lib/commerce";
export type ListArgs = { filter: ListFilter; pageable: PageRequest };
export type DomainState = {
  home: Query<StorefrontView | null>;
  list: Query<Pageable<ProductView>, ListArgs>;
  filter: ListFilter;
  page: number;
  /** 틀과 치수표. 관리자에서 고친다. */
  fitting: Query<Fitting>;
  /** 손님이 적은 발 치수. 이 브라우저에만 남는다. */
  foot: Foot;
  isSaving: boolean;
  error: string | null;
  /** 세 번째 제네릭이 seed 모양: 목록 항목이 곧 상세라 `ProductView` 그대로다(파생 프로젝트는 요약 타입으로 좁힌다). */
  detail: Query<ProductView | null, string, ProductView>;
  categories: Query<CategoryView[]>;
};
export type DomainActions = {
  setFilter(filter: Partial<ListFilter>): void;
  setPage(page: number): void;
  navigatePage(page: number, query: string): void;
  refresh(): Promise<void>;
  /** 지난번에 적은 발 치수를 불러온다. 서버가 그린 화면을 이어받은 뒤에 부른다. */
  loadFoot(): void;
  setFoot(patch: Partial<Foot>): void;
};
