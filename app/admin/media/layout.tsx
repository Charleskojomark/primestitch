import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Admin Lookbook & Cloudinary Media",
  description: "Upload garment photography and 360-degree drape reels to Cloudinary and sync directly to the live catalogue.",
  path: "/admin/media",
  noIndex: true,
});

export default function AdminMediaLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
