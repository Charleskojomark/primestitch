import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";
import { MeasurerShell } from "@/components/portals/MeasurerShell";

export const metadata: Metadata = buildPageMetadata({
  title: "Doorstep Measurement Officer Portal",
  description:
    "Restricted field fitter dashboard for logging verified customer anatomical measurements and fitting schedules.",
  path: "/measurer",
  noIndex: true,
});

export default function MeasurerLayout({ children }: { children: React.ReactNode }) {
  return <MeasurerShell>{children}</MeasurerShell>;
}
