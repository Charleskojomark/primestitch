import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Book a Certified Doorstep Fitter",
  description:
    "Schedule an accredited PrimeStitch measurement specialist to visit your home, office, or event venue across Aba, Umuahia, Owerri, Port Harcourt, and beyond.",
  path: "/measurement/book",
});

export default function MeasurementBookLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
