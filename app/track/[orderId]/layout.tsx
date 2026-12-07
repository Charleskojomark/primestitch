import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

type Props = {
  params: { orderId: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const safeId = decodeURIComponent(params.orderId || "").replace(/[<>"'`]/g, "");
  const displayId = safeId.startsWith("#") ? safeId : `#${safeId}`;

  return buildPageMetadata({
    title: `Track Order ${displayId}`,
    description: `Live 9-stage Aba atelier production status and guaranteed delivery date tracker for PrimeStitch order ${displayId}.`,
    path: `/track/${encodeURIComponent(safeId)}`,
    noIndex: true,
  });
}

export default function TrackOrderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
