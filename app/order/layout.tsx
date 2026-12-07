import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Start a Custom Tailoring Order",
  description:
    "Commission your custom-made Nigerian outfit online. Choose design, fabric, exact measurements or doorstep fitting, and lock in a firm delivery date.",
  path: "/order",
});

export default function OrderLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
