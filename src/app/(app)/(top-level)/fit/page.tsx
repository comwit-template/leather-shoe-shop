import { buildMetadata } from "@/lib/seo";
import { storefrontText } from "@/lib/ui-text";
import Fit from "@/services/app/page/fit";

export const metadata = buildMetadata({
  title: storefrontText.fit,
  description: "발길이나 운동화 사이즈로 구두 사이즈를 추천합니다. 발볼 둘레를 입력하면 구두 틀도 함께 추천합니다.",
  path: "/fit",
});

export default function Page() {
  return <Fit />;
}
