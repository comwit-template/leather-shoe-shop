"use server";
import { createAction } from "@/lib/utils";
import { defaultFitting, type Fitting } from "@/lib/commerce";
import { storefrontSchema } from "@/lib/storefront";
import { commerceAction } from "@/server/commerce";
import { storefrontRepository } from "@/server/repository";
async function _fitting(): Promise<Fitting> {
  return commerceAction(async () => {
    const raw = await storefrontRepository.find();
    return raw
      ? storefrontSchema.parse(JSON.parse(raw)).fitting
      : defaultFitting();
  });
}
export const fitting = createAction(_fitting);
