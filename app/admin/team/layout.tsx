import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Admin Atelier Benches & Team",
  description: "Manage master tailors, doorstep measurement officers, bench capacity, and staff roles.",
  path: "/admin/team",
  noIndex: true,
});

export default function AdminTeamLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
