import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";
import { TailorShell } from "@/components/portals/TailorShell";

export const metadata: Metadata = buildPageMetadata({
  title: "Master Tailor Bench Portal",
  description:
    "Restricted Aba atelier workstation for assigned cutting, sewing, finishing, and 14-point quality verification.",
  path: "/tailor",
  noIndex: true,
});

export default function TailorLayout({ children }: { children: React.ReactNode }) {
  return <TailorShell>{children}</TailorShell>;
}
