import { existsSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { lastsOf, productDetailSchema } from "@/lib/commerce";
import {
  sampleCart,
  sampleCatalog,
  sampleData,
  sampleOrders,
} from "@/lib/sample-shop";
import { SETUP_PROMPT } from "@/lib/setup-prompt";
import { samplePhotos } from "../scripts/seed/catalog";

vi.mock("@/server/repository", () => ({}));

function browser(blocked = false) {
  const saved = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem(key: string, value: string) {
      if (blocked) throw new Error("storage is blocked");
      saved.set(key, value);
    },
  };
  vi.stubGlobal("window", { localStorage });
  vi.stubGlobal("localStorage", localStorage);
}
beforeEach(() => browser());
afterEach(() => vi.unstubAllGlobals());

const { products, categories, home } = sampleData;

it("links every banner, section, category and swatch to something that exists", async () => {
  const links = [
    "/products",
    ...categories.map((category) => "/products?category=" + category.id),
    ...products.map((product) => "/products/" + product.id),
  ];
  for (const banner of home.banners) expect(links).toContain(banner.href);
  for (const section of home.collections)
    expect(section.products.length).toBeGreaterThan(0);
  for (const category of categories)
    expect(products.some((p) => p.categoryId === category.id)).toBe(true);
  for (const product of products) {
    const values = product.skus.flatMap((sku) =>
      sku.options.map((option) => option.value),
    );
    for (const { value, image } of product.detail.swatches) {
      expect(values).toContain(value);
      if (image) expect(product.images.map((i) => i.url)).toContain(image);
    }
  }
  expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
});

it("has every picture file and stays inside the limits of the admin form", () => {
  for (const file of Object.values(samplePhotos()))
    expect(existsSync(file), file).toBe(true);
  const absolute = JSON.stringify(products.map((p) => p.detail)).replaceAll(
    '"/sample/',
    '"https://assets.invalid/',
  );
  for (const detail of JSON.parse(absolute))
    expect(productDetailSchema.parse(detail)).toEqual(detail);
});

it("keeps unconfirmed facts out of product pages and the seed", () => {
  for (const product of products) {
    expect(
      product.detail.facts.some(({ value }) => value.includes("판매자가 확인")),
    ).toBe(false);
  }
});

it("filters by category and searches names without spaces", async () => {
  const find = async (search: string, categoryId?: string) =>
    (
      await sampleCatalog.findAll(
        { search, categoryId, status: "" },
        { page: 1, limit: 50 },
      )
    ).items;
  const [first] = products;
  expect((await find(first.name.replaceAll(" ", ""))).map((p) => p.id)).toEqual(
    [first.id],
  );
  expect(await find("", first.categoryId!)).toEqual(
    products.filter((p) => p.categoryId === first.categoryId),
  );
  expect(await sampleCatalog.find("없는 상품")).toBeNull();
});

it("keeps only the shoes made on the chosen last", async () => {
  const { fitting } = home;
  for (const last of fitting.lasts) {
    const { items } = await sampleCatalog.findAll(
      { search: "", status: "", option: last.name },
      { page: 1, limit: 50 },
    );
    expect(items.length).toBeGreaterThan(0);
    expect(items).toEqual(
      products.filter((product) => lastsOf(product, fitting).includes(last)),
    );
  }
  // 치수표에 있는 치수만 판다. 옵션 이름이 다르면 틀 찾기와 상세가 이어지지 않는다.
  const sizes = fitting.rows.map(({ size }) => String(size));
  for (const { value } of products
    .flatMap((product) => product.skus.flatMap((sku) => sku.options))
    .filter(({ name }) => name === fitting.sizeOption))
    expect(sizes).toContain(value);
});

it("puts a product under every pair on the stairs", () => {
  for (const { spots, mobileSpots } of home.banners) {
    expect(spots.length).toBeGreaterThan(0);
    expect(mobileSpots.length).toBeGreaterThan(0);
    for (const { product, x, y } of [...spots, ...mobileSpots]) {
      expect(products).toContain(product);
      expect(Math.max(x, y)).toBeLessThan(100);
    }
  }
});

it("carries the made-to-order terms into the cart", async () => {
  const made = products.find((product) => product.detail.madeToOrder)!;
  await sampleCart.setQuantity(
    made.skus.find((sku) => sku.available > 0)!.id,
    1,
  );
  expect((await sampleCart.find()).items[0].madeToOrder).toEqual(
    made.detail.madeToOrder,
  );
});

it.each([
  ["saved", false],
  ["blocked", true],
])(
  "keeps the cart and orders in the browser when storage is %s",
  async (_name, blocked) => {
    browser(blocked);
    const { id: skuId } = products[0].skus.find((sku) => sku.available > 1)!;
    await sampleCart.setQuantity(skuId, 2);
    const cart = await sampleCart.find();
    expect(cart.items).toMatchObject([
      { productId: products[0].id, quantity: 2, purchasable: true },
    ]);
    expect(cart.total).toBe(cart.subtotal + cart.shippingFee);
    await expect(sampleCart.setQuantity(skuId, 1000)).rejects.toThrow(
      "켤레까지 담을 수 있습니다",
    );

    const id = await sampleOrders.place();
    expect((await sampleCart.find()).items).toEqual([]);
    expect(await sampleOrders.find(id)).toMatchObject({
      total: cart.total,
      paymentLabel: "결제 없음",
      items: [{ name: products[0].name, quantity: 2 }],
    });
    await expect(sampleOrders.place()).rejects.toThrow("장바구니");
  },
);

it("shows the same setup message in the admin guide, README and AGENTS", () => {
  for (const file of ["README.md", "AGENTS.md"]) {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    const text = readFileSync(file, "utf8").replaceAll(/^ *> ?/gm, "");
    expect(text, file).toContain(SETUP_PROMPT);
  }
  // 작업 화면의 입력칸에 그대로 들어간다. 채울 빈칸이 줄마다 하나씩 있어야 한다.
  expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000);
  const blanks = SETUP_PROMPT.split("\n").filter((line) => line.endsWith(":"));
  expect(blanks.length).toBeGreaterThanOrEqual(5);
  expect(blanks.length).toBeLessThanOrEqual(8);
});
