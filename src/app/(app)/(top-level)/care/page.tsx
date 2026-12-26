import { buildMetadata } from "@/lib/seo";
import { storefrontText } from "@/lib/ui-text";
import Care from "@/services/app/page/care";

export const metadata = buildMetadata({
  title: storefrontText.care,
  description: "구두 솔질부터 크림 사용법, 슈트리와 상자를 이용한 보관법까지 안내합니다.",
  path: "/care",
});

export default function Page() {
  return <Care />;
}
