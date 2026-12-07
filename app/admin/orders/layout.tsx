import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Admin Order Queue",
  description: "Monitor active made-to-measure garments, SLA deadlines, and tailor assignments across all 9 stages.",
  path: "/admin/orders",
  noIndex: true,
});

export default function AdminOrdersLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
