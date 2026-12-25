import { buildMetadata } from "@/lib/seo";
import { storefrontText } from "@/lib/ui-text";
import Care from "@/services/app/page/care";

export const metadata = buildMetadata({
  title: storefrontText.care,
  description: "먼지 털기, 크림 바르기, 쉬게 하기, 보관하기 순서로 적었어요.",
  path: "/care",
});

export default function Page() {
  return <Care />;
}
