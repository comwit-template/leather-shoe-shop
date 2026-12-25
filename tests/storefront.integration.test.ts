import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { v7 as uuid } from "uuid";
import { eq } from "drizzle-orm";
import type { Database } from "@/server/db";
import * as schema from "@/server/db/schema";
import { defaultFitting } from "@/lib/commerce";
import { emptyStorefront, storefrontSchema } from "@/lib/storefront";
const context = vi.hoisted(() => ({
  db: null as Database | null,
  admin: true,
}));
vi.mock("@/server/db", () => ({ getDb: async () => context.db! }));
vi.mock("@/server/config", () => ({
  config: {
    SHOP_NAME: "Test shop",
    COMWIT_STORAGE_PUBLIC_BASE_URL: "https://assets.invalid",
  },
}));
vi.mock("@/server/auth", () => ({
  requireAdmin: async () => {
    if (!context.admin) throw new Error("Unauthorized");
    return { id: "admin" };
  },
}));
vi.mock("@/lib/utils", () => ({ createAction: (fn: unknown) => fn }));
vi.mock("@/server/commerce", async () => ({
  ...(await import("@/server/commerce/presenters")),
  commerceAction: (work: () => unknown) => work(),
}));
import { find as adminFind } from "@/services/admin/api/storefront/actions/find";
import { save as adminSave } from "@/services/admin/api/storefront/actions/save";
import { find as publicFind } from "@/services/app/api/storefront/actions/find";
import { fitting as publicFitting } from "@/services/app/api/storefront/actions/fitting";
import { findAll } from "@/server/repository/catalog";
let dir: string;
let client: Client;
let productId: string;
let categoryId: string;
const image = {
  url: "https://assets.invalid/products/banner.webp",
  width: 1600,
  height: 800,
};
const banner = {
  image,
  alt: "Banner",
  href: "/products",
  enabled: true,
  spots: [],
  mobileSpots: [],
};
beforeEach(async () => {
  dir = mkdtempSync(join(tmpdir(), "shop-content-test-"));
  client = createClient({ url: `file:${join(dir, "db.sqlite")}` });
  context.db = drizzle(client, { schema }) as unknown as Database;
  context.admin = true;
  await migrate(context.db, { migrationsFolder: "./migrations" });
  const now = new Date();
  productId = uuid();
  categoryId = uuid();
  await context.db.insert(schema.categories).values({
    id: categoryId,
    name: "Category",
    slug: "category",
    createdAt: now,
    updatedAt: now,
  });
  await context.db.insert(schema.products).values({
    id: productId,
    categoryId,
    name: "Product",
    slug: "product",
    status: "active",
    images: "[]",
    createdAt: now,
    updatedAt: now,
  });
  await context.db.insert(schema.mediaAssets).values({
    id: uuid(),
    storageKey: "products/banner.webp",
    status: "ready",
    image: JSON.stringify(image),
    ownerId: "admin",
    createdAt: now,
    updatedAt: now,
  });
});
afterEach(() => {
  client.close();
  rmSync(dir, { recursive: true, force: true });
});
it("publishes administrator uploads, links and order from the persisted home document", async () => {
  const input = {
    ...emptyStorefront(),
    banners: [
      { ...banner, alt: "First banner" },
      { ...banner, alt: "Second banner", href: "/cart" },
    ],
    collections: [{ title: "Selected", productIds: [productId] }],
  };
  await adminSave(input);
  expect(await adminFind()).toEqual(input);
  const home = await publicFind();
  expect(home.banners.map((banner) => banner.alt)).toEqual([
    "First banner",
    "Second banner",
  ]);
  expect(home.collections[0].products[0].id).toBe(productId);
  expect(home.categories[0].id).toBe(categoryId);
  await adminSave({ ...input, banners: [...input.banners].reverse() });
  expect((await publicFind()).banners[0].href).toBe("/cart");
});
it("renders no artificial banner and removes disabled banners and unpublished collections", async () => {
  expect((await publicFind()).banners).toEqual([]);
  await adminSave({
    ...emptyStorefront(),
    banners: [{ ...banner, alt: "Hidden", enabled: false }],
    collections: [{ title: "Selected", productIds: [productId] }],
  });
  await context
    .db!.update(schema.products)
    .set({ status: "draft" })
    .where(eq(schema.products.id, productId));
  expect(await publicFind()).toMatchObject({ banners: [], collections: [] });
  await adminSave(emptyStorefront());
  expect(await adminFind()).toEqual(emptyStorefront());
});
it("shows the products placed on banners and looks and drops them when they are no longer on sale", async () => {
  const href = "/products/" + productId;
  const spot = { productId, x: 20, y: 80, width: 15 };
  const fitting = { ...defaultFitting(), sneakerGap: 10 };
  await adminSave({
    ...emptyStorefront(),
    banners: [
      {
        ...banner,
        mobileImage: image,
        spots: [spot],
        mobileSpots: [{ ...spot, width: 32 }],
      },
    ],
    closeups: [{ image, title: "Sole", href }],
    looks: [{ image, title: "Worn", productIds: [productId] }],
    care: [{ image, title: "Brush", text: "Brush first" }],
    fitting,
  });
  const home = await publicFind();
  expect(home.banners[0]).toMatchObject({
    spots: [{ x: 20, y: 80, width: 15, product: { id: productId } }],
    mobileSpots: [{ width: 32, product: { id: productId } }],
  });
  expect(home.closeups).toEqual([{ image, title: "Sole", href }]);
  expect(home.looks[0].products[0].id).toBe(productId);
  expect(home.care).toMatchObject([{ title: "Brush" }]);
  expect(home.fitting).toEqual(fitting);
  expect(await publicFitting()).toEqual(fitting);
  await context
    .db!.update(schema.products)
    .set({ status: "archived" })
    .where(eq(schema.products.id, productId));
  const later = await publicFind();
  expect(later.banners[0]).toMatchObject({ spots: [], mobileSpots: [] });
  expect(later.looks).toMatchObject([{ title: "Worn", products: [] }]);
});
it("refuses a banner spot without a product and a broken size table", async () => {
  await expect(
    adminSave({
      ...emptyStorefront(),
      banners: [
        { ...banner, spots: [{ productId: uuid(), x: 1, y: 1, width: 10 }] },
      ],
    }),
  ).rejects.toThrow();
  const fitting = defaultFitting();
  await expect(
    adminSave({
      ...emptyStorefront(),
      fitting: { ...fitting, rows: fitting.rows.toReversed() },
    }),
  ).rejects.toThrow();
  expect(await adminFind()).toEqual(emptyStorefront());
  expect(await publicFitting()).toEqual(defaultFitting());
});
it("protects editing, validates links and rejects an unverified upload without replacing saved content", async () => {
  context.admin = false;
  await expect(adminSave(emptyStorefront())).rejects.toThrow("Unauthorized");
  await expect(adminFind()).rejects.toThrow("Unauthorized");
  context.admin = true;
  for (const href of [
    "javascript:alert(1)",
    "//example.test",
    "/\\example.test",
  ])
    expect(
      storefrontSchema.safeParse({
        banners: [{ image, alt: "Banner", href, enabled: true }],
      }).success,
    ).toBe(false);
  await expect(
    adminSave({
      ...emptyStorefront(),
      banners: [
        {
          ...banner,
          image: {
            ...image,
            url: "https://assets.invalid/products/missing.webp",
          },
        },
      ],
      collections: [],
    }),
  ).rejects.toThrow();
  expect(await adminFind()).toEqual(emptyStorefront());
});
it("filters products by the selected real category on the server", async () => {
  expect(
    (
      await findAll(
        { search: "", status: "", categoryId },
        { page: 1, limit: 20 },
        true,
      )
    ).total,
  ).toBe(1);
  expect(
    (
      await findAll(
        { search: "", status: "", categoryId: uuid() },
        { page: 1, limit: 20 },
        true,
      )
    ).total,
  ).toBe(0);
});
it("filters products by an option value they are sold in", async () => {
  const now = new Date();
  const sku = (code: string, value: string, active = true) => ({
    id: uuid(),
    productId,
    code,
    optionKey: code,
    options: JSON.stringify([
      { name: "치수", value: "255" },
      { name: "발볼", value },
    ]),
    price: 1000,
    active,
    createdAt: now,
    updatedAt: now,
  });
  await context
    .db!.insert(schema.skus)
    .values([sku("A", "넓은 틀"), sku("B", "좁은 틀", false)]);
  const total = async (option: string) =>
    (
      await findAll(
        { search: "", status: "", option },
        { page: 1, limit: 20 },
        true,
      )
    ).total;
  expect(await total("넓은 틀")).toBe(1);
  // 내린 옵션, 값의 일부, 옵션 이름으로는 찾지 않는다.
  expect(await total("좁은 틀")).toBe(0);
  expect(await total("넓은")).toBe(0);
  expect(await total("발볼")).toBe(0);
});
