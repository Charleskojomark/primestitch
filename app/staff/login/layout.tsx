import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Atelier Staff & Artisan Portal Login",
  description:
    "Restricted workstation access for PrimeStitch Operations Administrators, Master Tailors, and Field Measurement Specialists.",
  path: "/staff/login",
  noIndex: true,
});

export default function StaffLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
