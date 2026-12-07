import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";
import { INITIAL_DESIGNS } from "@/lib/data";
import { getDesigns } from "@/lib/db";

type Props = {
  params: { id: string };
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const safeId = decodeURIComponent(params.id || "").replace(/[<>"'`]/g, "");

  let design = INITIAL_DESIGNS.find((d) => d.id === safeId || d.slug === safeId);
  if (!design) {
    try {
      const dbDesigns = await getDesigns();
      design = dbDesigns.find((d) => d.id === safeId || d.slug === safeId);
    } catch {
      // Fall back to static/default metadata if DB lookup is temporarily unavailable
    }
  }

  if (!design) {
    return buildPageMetadata({
      title: "Custom Made Garment Lookbook",
      description:
        "Configure authentic fabric swatches, colourways, and exact body measurements with a guaranteed delivery date from Aba Master Atelier.",
      path: `/designs/${safeId}`,
    });
  }

  const priceFormatted = `₦${Number(design.startingPrice).toLocaleString("en-NG")}`;
  const cleanTitle = `${design.name} — From ${priceFormatted}`;
  const cleanDesc =
    design.description ||
    `Made-to-measure ${design.name} (${design.category}) crafted in Aba with locked ${design.standardLeadDays}-day delivery guarantee.`;

  return buildPageMetadata({
    title: cleanTitle,
    description: cleanDesc,
    path: `/designs/${design.id}`,
    image: design.heroImage,
    imageAlt: design.imageAlt || design.name,
  });
}

export default function DesignDetailLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
