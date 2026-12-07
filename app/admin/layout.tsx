import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";
import { AdminShell } from "@/components/portals/AdminShell";

export const metadata: Metadata = buildPageMetadata({
  title: "Operations Admin Workstation",
  description:
    "Restricted PrimeStitch production command center for order routing, SLA monitoring, artisan capacity, and catalogue management.",
  path: "/admin",
  noIndex: true,
});

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
