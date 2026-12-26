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
  days: "약 3주",
  terms:
    "선택한 발볼과 사이즈에 맞춰 구두를 만듭니다. 제작을 시작한 뒤에는 단순 변심으로 취소·교환·반품할 수 없습니다. 구두에 흠이 있거나 주문과 다른 상품을 받으신 경우 교환 또는 환불해 드립니다.",
};

const SIZES = Array.from({ length: 11 }, (_, index) => String(230 + index * 5));
type Last = "좁은 틀" | "보통 틀" | "넓은 틀";

const shoe = ({
  id,
  lasts,
  leather,
  sole,
  ...item
}: Omit<SampleItem, "images" | "options" | "facts" | "scenes"> & {
  lasts: Last[];
  /** 가죽·굽·창에 붙이는 한 문장. */
  leather: string;
  sole: string;
}): SampleItem => ({
  ...item,
  id,
  images: [`${id}.webp`, `${id}-front.webp`, `${id}-worn.webp`],
  options: [
    { name: "발볼", values: lasts },
    { name: "치수", values: SIZES },
  ],
  scenes: (
    [
      ["leather", "가죽", leather],
      ["sole", "굽과 창", sole],
    ] as const
  ).map(([kind, title, text]) => ({
    image: `${id}-${kind}.webp`,
    title,
    text,
  })),
  facts: (
    [
      ["겉가죽", TO_CONFIRM],
      ["안감", TO_CONFIRM],
      ["굽 높이", TO_CONFIRM],
      ["창", TO_CONFIRM],
      ["제조국", TO_CONFIRM],
      ["취급 주의", TO_CONFIRM],
    ] as [string, string][]
  ).filter(([, value]) => value !== TO_CONFIRM),
});

export const items: SampleItem[] = [
  shoe({
    id: "porch",
    name: "Porch 페니 로퍼",
    category: "loafer",
    price: 258000,
    description: "정장과 청바지에 두루 어울리는 검정 페니 로퍼입니다.",
    lasts: ["좁은 틀", "보통 틀"],
    soldOut: ["좁은 틀/230", "보통 틀/280"],
    leather: "매끈한 검정 가죽으로 만든 발등 띠에 가느다란 홈을 냈습니다.",
    sole: "낮고 반듯한 굽과 가장자리를 한 줄로 박음질한 밑창을 썼습니다.",
  }),
  shoe({
    id: "slope",
    name: "Slope 유팁 더비",
    category: "derby",
    price: 298000,
    description:
      "앞코를 굵은 실로 U자 모양으로 꿰맨 밤색 더비입니다. 끈 구멍은 네 쌍입니다.",
    lasts: ["보통 틀", "넓은 틀"],
    madeToOrder: MADE_TO_ORDER,
    leather: "앞코로 갈수록 밤색이 조금 더 짙습니다.",
    sole: "굽 옆면은 짙은 밤색입니다. 밑창에는 얕은 홈을 촘촘히 냈습니다.",
  }),
  shoe({
    id: "gate",
    name: "Gate 첼시 부츠",
    category: "boots",
    price: 338000,
    description:
      "옆면에 고무 밴드를 넣어 끈 없이 신고 벗는 검정 첼시 부츠입니다.",
    lasts: ["좁은 틀", "보통 틀"],
    leather: "가죽 한 장으로 발등을 덮어 이음매가 없습니다.",
    sole: "얇은 밑창을 사용했습니다.",
  }),
  shoe({
    id: "dusk",
    name: "Dusk 스웨이드 로퍼",
    category: "loafer",
    price: 248000,
    description: "발등에 띠 하나만 두른 밤색 스웨이드 로퍼입니다.",
    lasts: ["좁은 틀"],
    soldOut: ["좁은 틀/275", "좁은 틀/280"],
    leather: "털이 짧은 스웨이드로, 결의 방향에 따라 색이 다르게 보입니다.",
    sole: "굽은 낮고 넓습니다. 무늬 없는 얇은 밑창을 썼습니다.",
  }),
  shoe({
    id: "lamp",
    name: "Lamp 플레인 더비",
    category: "derby",
    price: 278000,
    description: "앞코에 절개선이 없는 검정 더비입니다. 끈 구멍은 세 쌍입니다.",
    lasts: ["좁은 틀", "보통 틀", "넓은 틀"],
    leather: "앞코는 둥글고 가죽에 잔주름이 있습니다.",
    sole: "뒤에서 본 굽은 직사각형입니다. 밑창 둘레를 따라 겉가죽과 꿰맸습니다.",
  }),
  shoe({
    id: "latch",
    name: "Latch 태슬 로퍼",
    category: "loafer",
    price: 268000,
    description:
      "입구를 따라 두른 가죽끈을 발등에서 술로 묶은 밤색 로퍼입니다.",
    lasts: ["좁은 틀", "보통 틀"],
    leather: "술은 겉가죽과 같은 밤색입니다.",
    sole: "낮은 굽을 세 겹으로 쌓았습니다. 밑창 앞쪽에는 검은 판을 덧댔습니다.",
  }),
  shoe({
    id: "corner",
    name: "Corner 캡토 더비",
    category: "derby",
    price: 288000,
    description:
      "앞코에 가로 절개선을 넣은 검정 더비입니다. 끈 구멍은 다섯 쌍입니다.",
    lasts: ["보통 틀", "넓은 틀"],
    soldOut: ["넓은 틀/230", "넓은 틀/235"],
    leather: "앞코에만 광택을 냈습니다.",
    sole: "뒤꿈치 바깥쪽에 조각을 덧댔습니다. 밑창은 가운데가 살짝 오목합니다.",
  }),
  shoe({
    id: "moon",
    name: "Moon 처커 부츠",
    category: "boots",
    price: 318000,
    description: "끈 구멍이 두 쌍인 짙은 밤색 스웨이드 처커 부츠입니다.",
    lasts: ["보통 틀", "넓은 틀"],
    leather: "털이 짧은 스웨이드를 썼습니다.",
    sole: "굽은 낮고 넓습니다. 밑창은 밝은 꿀색입니다.",
  }),
  shoe({
    id: "stoop",
    name: "Stoop 슬립온",
    category: "loafer",
    price: 238000,
    description: "끈이나 발등 장식 없이 발을 넣어 신는 검정 슬립온입니다.",
    lasts: ["보통 틀", "넓은 틀"],
    leather: "발등을 가죽 한 장으로 덮었습니다.",
    sole: "굽이 낮습니다. 밑창은 얇고 무늬가 거의 없습니다.",
  }),
  shoe({
    id: "hill",
    name: "Hill 레이스업 부츠",
    category: "boots",
    price: 358000,
    description: "여섯 쌍의 끈 구멍으로 발목까지 조절하는 밤색 앵클부츠입니다.",
    lasts: ["보통 틀", "넓은 틀"],
    madeToOrder: MADE_TO_ORDER,
    leather:
      "은은한 광택이 있는 밤색 가죽으로 절개선 없이 앞코를 만들었습니다.",
    sole: "앞창부터 굽까지 같은 무늬로 깊은 홈을 냈습니다.",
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
    title: "뒤꿈치와 발끝 표시",
    text: "종이 위에 서서 뒤꿈치를 벽에 붙입니다. 뒤꿈치와 가장 긴 발가락 끝을 종이에 표시합니다.",
  },
  {
    image: "measure-2.webp",
    title: "발길이 재기",
    text: "양발 모두 두 점 사이를 자로 재고, 더 긴 쪽의 길이를 mm 단위로 입력해 주세요.",
  },
  {
    image: "measure-3.webp",
    title: "발볼 둘레 재기",
    text: "엄지발가락과 새끼발가락 아래 튀어나온 뼈를 지나도록 줄자를 한 바퀴 감습니다. 줄자를 조이지 않고 둘레를 잽니다.",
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
    title: "가장자리를 박음질한 밑창",
    product: "porch",
  },
  { image: "dusk-leather.webp", title: "털이 짧은 스웨이드", product: "dusk" },
  { image: "hill-sole.webp", title: "홈이 깊은 밑창", product: "hill" },
];

/** 신은 발. */
export const looks = [
  {
    image: "slope-worn.webp",
    title: "Slope 유팁 더비 착용 모습",
    items: ["slope"],
  },
  {
    image: "gate-worn.webp",
    title: "Gate 첼시 부츠 착용 모습",
    items: ["gate"],
  },
  {
    image: "porch-worn.webp",
    title: "Porch 페니 로퍼 착용 모습",
    items: ["porch"],
  },
];

/** 관리법 화면. */
export const care = [
  {
    image: "care-brush.webp",
    title: "먼지 털기",
    text: "구두를 벗은 뒤 말털 솔로 밑창과 가죽 사이의 먼지를 털어 냅니다. 스웨이드는 고무 솔로 결을 따라 한 방향으로 빗습니다.",
  },
  {
    image: "care-cream.webp",
    title: "크림 바르기",
    text: "먼저 눈에 띄지 않는 곳에 발라 색을 확인합니다. 마른 천에 크림을 쌀알만큼 덜어 원을 그리며 펴 바르고 약 10분 뒤에 솔질합니다.",
  },
  {
    image: "care-tree.webp",
    title: "슈트리로 모양 잡기",
    text: "하루 신은 구두는 슈트리를 넣고 하루 동안 둡니다. 발등 주름을 펴고 안쪽 습기를 빼는 데 도움이 됩니다.",
  },
  {
    image: "care-box.webp",
    title: "장기 보관",
    text: "종이로 앞코를 채우고 천 주머니에 한 짝씩 넣습니다. 상자에 담아 햇빛이 들지 않는 곳에 보관합니다.",
  },
];

/** 상품을 골라 큰 사진과 함께 놓는 진열. 관리자에서 더하고 뺄 수 있다. */
export const sections: { title: string; image?: string; items: string[] }[] =
  [];

export const detailNotice =
  "화면에 따라 실제 가죽 색과 차이가 있을 수 있습니다.";
