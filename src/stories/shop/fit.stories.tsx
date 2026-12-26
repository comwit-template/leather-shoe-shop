/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import Fit from "@/services/app/page/fit";
import { sampleStore } from "../fixtures";

const { rows, lasts } = sampleStore.storefront.fitting;
const meta = {
  id: "shop-fit",
  title: "쇼핑몰/사이즈 찾기",
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: "/fit" } },
    apiMock: { data: sampleStore },
  },
  render: () => (
    <TopLevelLayout>
      <Fit />
    </TopLevelLayout>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "발을 재서 사이즈 찾기",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const row = rows[Math.floor(rows.length / 2)];
    const last = lasts.at(-1)!;
    const write = async (label: string, value: number) => {
      const field = await canvas.findByLabelText(label);
      await userEvent.clear(field);
      await userEvent.type(field, String(value));
    };
    await write("발길이", row.length);
    await write("발볼 둘레", row.girths.at(-1)!);
    await expect(
      await canvas.findByRole("heading", {
        name: new RegExp("^" + last.name + "로 만든 구두"),
      }),
    ).toBeInTheDocument();
  },
};
export const Empty: Story = {
  name: "올린 구두 없음",
  parameters: { apiMock: { mode: "empty" } },
};
