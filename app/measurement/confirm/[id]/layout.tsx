import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

type Props = {
  params: { id: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const safeId = decodeURIComponent(params.id || "").replace(/[<>"'`]/g, "");

  return buildPageMetadata({
    title: `Doorstep Fitting Booking ${safeId}`,
    description:
      "Confirmed doorstep measurement session and verified anatomical fit profile scheduled with PrimeStitch.",
    path: `/measurement/confirm/${encodeURIComponent(safeId)}`,
    noIndex: true,
  });
}

export default function MeasurementConfirmLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
