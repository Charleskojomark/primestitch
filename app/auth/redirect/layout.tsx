import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Signing In to Your Atelier Account",
  description:
    "Authenticating your PrimeStitch customer profile and routing you to your fit dashboard.",
  path: "/auth/redirect",
  noIndex: true,
});

export default function AuthRedirectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
