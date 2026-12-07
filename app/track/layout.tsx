import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Track 9-Stage Garment Production",
  description:
    "Follow your outfit live from order receipt through cutting, sewing, finishing, 14-point QC audit, and courier dispatch with locked SLA dates.",
  path: "/track",
});

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
