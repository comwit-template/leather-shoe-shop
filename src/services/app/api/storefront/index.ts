import { resolveActions } from "@/lib/utils";
import { find } from "./actions/find";
import { fitting } from "./actions/fitting";
export * from "./types";
export const storefront = resolveActions({ find, fitting });
