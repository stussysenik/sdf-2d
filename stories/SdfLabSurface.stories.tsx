import type { Meta, StoryObj } from "@storybook/react";
import { SdfLabSurface } from "./SdfLabSurface";

const meta = {
  title: "Experiments/SdfLabSurface",
  component: SdfLabSurface,
  args: {
    eyebrow: "Signed distance choreography",
    title: "A field-driven concept surface with real interaction tension.",
    body: "PixiJS owns the live rendering, Zig shapes a tiny SDF math core, and Storybook becomes the place to tune the interaction language."
  },
  tags: ["autodocs"]
} satisfies Meta<typeof SdfLabSurface>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SharperEditorial: Story = {
  args: {
    eyebrow: "Storybook design pass",
    title: "Tighter copy, hotter contours, same underlying surface.",
    body: "Use this variant when you want a more declarative product-story tone while preserving the same shader and control structure."
  }
};
