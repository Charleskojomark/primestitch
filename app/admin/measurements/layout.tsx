import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Admin Fitting Appointments",
  description: "Manage scheduled doorstep measurement bookings and field fitter assignments.",
  path: "/admin/measurements",
  noIndex: true,
});

export default function AdminMeasurementsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
