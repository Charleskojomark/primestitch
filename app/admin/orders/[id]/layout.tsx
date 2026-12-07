import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

type Props = {
  params: { id: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const safeId = decodeURIComponent(params.id || "").replace(/[<>"'`]/g, "");
  return buildPageMetadata({
    title: `Order Docket ${safeId}`,
    description: `Detailed production controls, fit sheet, and cost breakdown for PrimeStitch order ${safeId}.`,
    path: `/admin/orders/${encodeURIComponent(safeId)}`,
    noIndex: true,
  });
}

export default function AdminOrderDetailLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
