/**
 * 견본 상점의 내용. 연결하기 전에는 이 파일을 고치면 화면이 바뀌고, `pnpm seed:catalog` 가 그대로 DB 로 옮긴다.
 * 사진은 `public/sample/` 에 두고 확장자까지 적는다. 카테고리와 상품의 `id` 는 주소로도 쓰므로 영문 소문자, 숫자, 하이픈만 쓴다.
 */
type Option = { name: string; values: string[] };
export type SampleItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  images: string[];
  /** 옵션마다 값을 모두 곱해 SKU 를 만든다. 비우면 옵션 없는 상품 하나다. */
  options?: Option[];
  /** 품절로 보일 옵션 조합. 값을 `/` 로 잇는다. */
  soldOut?: string[];
  /** 옵션 값에 붙이는 색과 사진. */
  swatches?: { value: string; color?: string; image?: string }[];
  scenes?: { image: string; title: string; text: string }[];
  facts?: [name: string, value: string][];
  table?: { title: string; columns: string[]; rows: string[][] };
  /** 주문을 받고 만드는 구두. 걸리는 날과 교환·반품 기준. */
  madeToOrder?: { days: string; terms: string };
};

/** 견본 사진의 크기. 여기 없는 파일은 4:5(1120×1400)로 본다. */
export const pictureSize = (file: string): [width: number, height: number] =>
  /^stairs-\d-tall\./.test(file)
    ? [1080, 1350]
    : /^stairs-\d\./.test(file)
      ? [2000, 1000]
      : /^lasts\./.test(file)
        ? [1218, 1400]
        : /-(sole|leather)\.|^(measure|care)-/.test(file)
          ? [1000, 1000]
          : /-(front|worn)\./.test(file)
            ? [896, 1120]
            : [1120, 1400];
/** 목록에서 쓰는 작은 사진이 `-s` 를 붙여 함께 있는 파일. */
export const hasThumb = (file: string) => /^(?!lasts)[a-z]+\.webp$/.test(file);

export const categories = [
  { id: "loafer", name: "로퍼", image: "porch.webp" },
  { id: "derby", name: "더비", image: "lamp.webp" },
  { id: "boots", name: "앵클부츠", image: "gate.webp" },
];

/** 소재, 굽 높이, 제조국, 취급 주의는 지어내지 않는다. 파는 사람이 확인한 값으로 바꾼다. */
const TO_CONFIRM = "판매자가 확인해서 적을 자리예요";
const MADE_TO_ORDER = {
  days: "3주쯤",
  terms:
    "주문한 치수와 틀로 새로 만드는 구두라, 만들기 시작한 뒤에는 단순 변심으로 취소하거나 교환·반품할 수 없어요. 받은 구두에 흠이 있거나 주문과 다르면 교환하거나 환불해 드려요.",
};

const SIZES = Array.from({ length: 11 }, (_, index) => String(230 + index * 5));
type Last = "좁은 틀" | "보통 틀" | "넓은 틀";

type Photo = "front" | "worn" | "leather" | "sole";
const shoe = ({
  id,
  photos = ["front", "worn", "leather", "sole"],
  lasts,
  leather,
  heel,
  sole,
  ...item
}: Omit<SampleItem, "images" | "options" | "facts" | "scenes"> & {
  /** 옆모습 말고 준비된 사진. 비우면 네 장이 모두 있는 것으로 본다. */
  photos?: Photo[];
  lasts: Last[];
  /** 가죽·굽·창에 붙이는 한 문장. */
  leather: string;
  heel: string;
  sole: string;
}): SampleItem => ({
  ...item,
  id,
  images: [
    `${id}.webp`,
    ...(["front", "worn"] as const)
      .filter((kind) => photos.includes(kind))
      .map((kind) => `${id}-${kind}.webp`),
  ],
  options: [
    { name: "발볼", values: lasts },
    { name: "치수", values: SIZES },
  ],
  scenes: (
    [
      ["leather", "가죽", leather],
      ["sole", "굽과 창", `${heel} ${sole}`],
    ] as const
  )
    .filter(([kind]) => photos.includes(kind))
    .map(([kind, title, text]) => ({
      image: `${id}-${kind}.webp`,
      title,
      text,
    })),
  facts: [
    ["겉가죽", TO_CONFIRM],
    ["안감", TO_CONFIRM],
    ["굽 높이", TO_CONFIRM],
    ["창", TO_CONFIRM],
    ["제조국", TO_CONFIRM],
    ["취급 주의", TO_CONFIRM],
  ],
});

export const items: SampleItem[] = [
  shoe({
    id: "porch",
    name: "Porch 페니 로퍼",
    category: "loafer",
    price: 258000,
    description:
      "발등 띠에 가는 홈을 낸 검정 로퍼예요. 정장에도 청바지에도 신어요.",
    lasts: ["좁은 틀", "보통 틀"],
    soldOut: ["좁은 틀/230", "보통 틀/280"],
    leather: "매끈한 검정이에요. 발등 띠의 홈은 가늘게 한 줄이에요.",
    heel: "굽은 낮고 반듯해요.",
    sole: "창 가장자리를 따라 실밥이 한 줄 지나가요.",
  }),
  shoe({
    id: "slope",
    name: "Slope 유팁 더비",
    category: "derby",
    price: 298000,
    description:
      "앞코를 두 조각으로 나눠 굵은 실로 꿰맨 밤색 더비예요. 끈 구멍은 네 쌍이에요.",
    lasts: ["보통 틀", "넓은 틀"],
    madeToOrder: MADE_TO_ORDER,
    leather: "밤색이 앞코로 갈수록 조금 짙어져요.",
    heel: "굽 옆면도 짙은 밤색이에요.",
    sole: "밑창에 얕은 홈을 촘촘히 냈어요.",
  }),
  shoe({
    id: "gate",
    name: "Gate 첼시 부츠",
    category: "boots",
    price: 338000,
    description: "끈 없이 옆 고무로 신고 벗는 검정 앵클부츠예요.",
    photos: ["front", "worn"],
    lasts: ["좁은 틀", "보통 틀"],
    leather: "발등에 이음매 없이 한 장으로 이어져요.",
    heel: "바지 밑단이 얹히는 높이예요.",
    sole: "얇은 창이라 발목 선이 가볍게 떨어져요.",
  }),
  shoe({
    id: "dusk",
    name: "Dusk 스웨이드 로퍼",
    category: "loafer",
    price: 248000,
    description: "힘을 뺀 밤색 스웨이드 로퍼예요. 발등에 띠 하나만 둘렀어요.",
    lasts: ["좁은 틀"],
    soldOut: ["좁은 틀/275", "좁은 틀/280"],
    leather: "짧은 털이 결을 따라 색이 달라 보여요.",
    heel: "굽을 낮고 넓게 두었어요.",
    sole: "밑창은 무늬 없이 얇아요.",
  }),
  shoe({
    id: "lamp",
    name: "Lamp 플레인 더비",
    category: "derby",
    price: 278000,
    description: "앞코에 아무 선도 없는 검정 더비예요. 끈 구멍은 세 쌍이에요.",
    lasts: ["좁은 틀", "보통 틀", "넓은 틀"],
    leather: "앞코가 둥글고, 주름이 곱게 잡혀요.",
    heel: "뒤에서 보면 굽이 반듯한 네모예요.",
    sole: "창과 겉가죽을 한 바퀴 돌려 꿰맸어요.",
  }),
  shoe({
    id: "latch",
    name: "Latch 태슬 로퍼",
    category: "loafer",
    price: 268000,
    description: "가죽끈이 입구를 한 바퀴 돌아 술로 묶이는 밤색 로퍼예요.",
    lasts: ["좁은 틀", "보통 틀"],
    leather: "밤색 가죽에 같은 색 술을 달았어요.",
    heel: "낮은 굽을 세 겹으로 쌓았어요.",
    sole: "밑창 앞쪽에 검은 판을 덧댔어요.",
  }),
  shoe({
    id: "corner",
    name: "Corner 캡토 더비",
    category: "derby",
    price: 288000,
    description:
      "앞코에 가로선 하나를 둔 검정 더비예요. 끈 구멍은 다섯 쌍이에요.",
    lasts: ["보통 틀", "넓은 틀"],
    soldOut: ["넓은 틀/230", "넓은 틀/235"],
    leather: "앞코만 거울처럼 닦았어요.",
    heel: "뒤꿈치 바깥쪽에 조각을 덧댔어요.",
    sole: "밑창 허리가 살짝 들어갔어요.",
  }),
  shoe({
    id: "moon",
    name: "Moon 처커 부츠",
    category: "boots",
    price: 318000,
    description:
      "끈 구멍이 두 쌍뿐인 짙은 밤색 스웨이드 부츠예요. 금방 신고 나가요.",
    lasts: ["보통 틀", "넓은 틀"],
    leather: "털이 짧고 색이 짙은 스웨이드예요.",
    heel: "굽이 낮고 넓어요.",
    sole: "밝은 꿀색 창이 옆에서도 보여요.",
  }),
  shoe({
    id: "stoop",
    name: "Stoop 슬립온",
    category: "loafer",
    price: 238000,
    description: "띠도 장식도 없는 검정 로퍼예요. 끈을 묶지 않고 바로 신어요.",
    lasts: ["보통 틀", "넓은 틀"],
    leather: "발등을 가죽 한 장으로 덮었어요.",
    heel: "낮은 굽이에요.",
    sole: "밑창은 얇고 무늬가 거의 없어요.",
  }),
  shoe({
    id: "hill",
    name: "Hill 레이스업 부츠",
    category: "boots",
    price: 358000,
    description: "발목을 여섯 쌍의 끈 구멍으로 조이는 밤색 앵클부츠예요.",
    lasts: ["보통 틀", "넓은 틀"],
    madeToOrder: MADE_TO_ORDER,
    leather: "은은하게 윤이 도는 밤색이에요. 앞코에 선을 두지 않았어요.",
    heel: "굽에도 앞창과 같은 홈을 냈어요.",
    sole: "밑창의 홈이 깊어요.",
  }),
];

/** 배너 사진 속 구두 자리. [상품, 가운데, 밑창 선, 너비] 를 사진 너비와 높이 100 기준으로 적는다. */
type Spot = [id: string, x: number, y: number, width: number];
export const banners: {
  image: string;
  alt: string;
  spots: Spot[];
  tall: Spot[];
}[] = [
  {
    image: "stairs-1",
    alt: "붉은 흙빛 계단에 한 켤레씩 놓인 구두 다섯 켤레",
    spots: [
      ["porch", 13.8, 85.2, 17],
      ["slope", 32.2, 75, 17],
      ["gate", 50, 65.4, 16],
      ["dusk", 68, 54.8, 16.5],
      ["lamp", 87.2, 45.2, 17],
    ],
    tall: [
      ["porch", 19.2, 81.2, 32],
      ["slope", 49.3, 67, 32],
      ["gate", 80, 51.6, 32],
    ],
  },
  {
    image: "stairs-2",
    alt: "그늘이 내려온 계단에 한 켤레씩 놓인 구두 다섯 켤레",
    spots: [
      ["latch", 13.8, 88.6, 18],
      ["corner", 33.2, 76.8, 17.5],
      ["moon", 51.2, 64.2, 17],
      ["stoop", 68.6, 52.4, 17],
      ["hill", 86.7, 39, 17],
    ],
    tall: [
      ["latch", 19.6, 81, 32],
      ["corner", 49, 67.6, 32],
      ["moon", 79, 53.4, 32],
    ],
  },
  {
    image: "stairs-3",
    alt: "문 앞까지 이어진 계단에 한 켤레씩 놓인 구두 다섯 켤레",
    spots: [
      ["stoop", 13.4, 87, 17.5],
      ["dusk", 31, 76.2, 18],
      ["corner", 49.5, 67, 18],
      ["latch", 67.7, 56.6, 18],
      ["gate", 86.5, 47.8, 17.5],
    ],
    tall: [
      ["stoop", 19.9, 72, 32],
      ["hill", 49.3, 59.8, 32],
      ["lamp", 79.9, 48.2, 32],
    ],
  },
];

/** 틀 사진과 발 재는 순서. 치수표는 `src/lib/commerce/shoe-last.ts` 의 `defaultFitting` 에 있다. */
export const lastsImage = "lasts.webp";
export const measureSteps = [
  {
    image: "measure-1.webp",
    title: "종이에 서서 두 점을 찍어요",
    text: "뒤꿈치를 벽에 붙이고 서서, 뒤꿈치와 가장 긴 발가락 끝에 점을 찍어요.",
  },
  {
    image: "measure-2.webp",
    title: "두 점 사이가 발길이예요",
    text: "자로 재서 mm로 적어요. 양쪽 발을 재고 긴 쪽을 써요.",
  },
  {
    image: "measure-3.webp",
    title: "줄자로 발볼을 한 바퀴 감아요",
    text: "엄지와 새끼발가락 뿌리의 튀어나온 뼈를 지나게, 조이지 않고 감아요.",
  },
];

/** 홈에 가까이 보여 주는 밑창과 가죽. */
export const closeups = [
  {
    image: "slope-leather.webp",
    title: "굵은 실로 꿰맨 앞코",
    product: "slope",
  },
  {
    image: "porch-sole.webp",
    title: "실밥을 한 줄 돌린 밑창",
    product: "porch",
  },
  { image: "dusk-leather.webp", title: "털이 짧은 스웨이드", product: "dusk" },
  { image: "hill-sole.webp", title: "홈이 깊은 밑창", product: "hill" },
];

/** 신은 발. */
export const looks = [
  { image: "slope-worn.webp", title: "골목 첫 계단", items: ["slope"] },
  { image: "gate-worn.webp", title: "대문 앞", items: ["gate"] },
  { image: "porch-worn.webp", title: "해 지는 현관", items: ["porch"] },
];

/** 관리법 화면. */
export const care = [
  {
    image: "care-brush.webp",
    title: "벗으면 먼저 털어요",
    text: "말 털 솔로 창과 가죽 사이의 먼지를 털어요. 스웨이드는 고무 솔로 결을 한쪽으로 빗어요.",
  },
  {
    image: "care-cream.webp",
    title: "크림은 쌀알만큼",
    text: "마른 천에 크림을 조금 덜어 둥글게 펴 바르고, 십 분쯤 뒤에 솔질해요. 안 보이는 곳에 먼저 발라 색을 확인해요.",
  },
  {
    image: "care-tree.webp",
    title: "하루 신고 하루 쉬어요",
    text: "슈트리를 넣어 두면 발등 주름이 펴지고 안쪽 습기가 빠져요.",
  },
  {
    image: "care-box.webp",
    title: "오래 두려면 상자에",
    text: "종이로 앞코를 채우고 천 주머니에 한 짝씩 넣어, 볕이 들지 않는 곳에 둬요.",
  },
];

/** 상품을 골라 큰 사진과 함께 놓는 진열. 관리자에서 더하고 뺄 수 있다. */
export const sections: { title: string; image?: string; items: string[] }[] =
  [];

export const detailNotice =
  "모니터에 따라 가죽 색이 조금 다르게 보일 수 있어요.";
