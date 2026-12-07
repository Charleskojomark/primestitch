import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Aso Ebi & Corporate Bulk Tailoring",
  description:
    "Synchronized 5 to 200+ group orders for weddings, church choirs, and corporate fleets. Unified dye lots, individual measurements, and one guaranteed handover date.",
  path: "/bulk",
});

export default function BulkLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
