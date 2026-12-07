import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Order Confirmed — Production Docket Created",
  description:
    "Your custom PrimeStitch order has entered the Aba master atelier queue with a locked delivery date and live 9-stage tracker.",
  path: "/order/success",
  noIndex: true,
});

export default function OrderSuccessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
