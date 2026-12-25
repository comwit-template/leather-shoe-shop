import { shopInfo } from "@/lib/shop-info";

// Shared by manifest, metadata and install banner.
export const PWA_CONFIG = {
  name: shopInfo.name,
  shortName: shopInfo.name,
  description: shopInfo.description,
  startUrl: "/",
  backgroundColor: "#97412a",
  themeColor: "#97412a",
} as const;
