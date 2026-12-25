import { buildMetadata } from "@/lib/seo";
import { storefrontText } from "@/lib/ui-text";
import Fit from "@/services/app/page/fit";

export const metadata = buildMetadata({
  title: storefrontText.fit,
  description: "운동화 치수, 발길이, 발볼 둘레를 적으면 맞는 틀과 치수를 찾아요.",
  path: "/fit",
});

export default function Page() {
  return <Fit />;
}
