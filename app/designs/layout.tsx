import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Made-to-Measure Garment Catalogue",
  description:
    "Browse 45+ signature Nigerian bespoke outfits — Senator suits, Royal Kaftans, Boubou sets, and modern two-pieces crafted in Aba with locked delivery dates.",
  path: "/designs",
});

export default function DesignsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
