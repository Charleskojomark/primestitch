import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { PrimeStitchProvider } from "@/lib/store";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://primestitch.favvybillionz.studio";

export const viewport: Viewport = {
  themeColor: "#0B1528",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PrimeStitch by Favvybillionz Luxe | Custom Made Wear Atelier",
    template: "%s | PrimeStitch",
  },
  description:
    "Your outfit, ready on the day you need it. Custom made Nigerian native wear, Senators, Kaftans, and shirts from Aba with locked delivery dates and 9-stage live tracking.",
  applicationName: "PrimeStitch",
  keywords: [
    "Nigerian custom made tailoring",
    "Aba tailor",
    "made-to-measure kaftan",
    "senator wear",
    "Nigerian native wear",
    "online tailor Nigeria",
    "guaranteed delivery date tailoring",
    "Aso Ebi bulk tailoring",
  ],
  authors: [{ name: "PrimeStitch by Favvybillionz Luxe" }],
  creator: "PrimeStitch",
  publisher: "PrimeStitch",
  formatDetection: {
    email: false,
    address: true,
    telephone: true,
  },
  openGraph: {
    title: "PrimeStitch by Favvybillionz Luxe | Custom Made Wear Atelier",
    description: "Your outfit, ready on the day you need it. Order custom made native wear and shirts online with locked delivery dates and 9-stage live progress tracking.",
    url: "/",
    siteName: "PrimeStitch",
    locale: "en_NG",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PrimeStitch by Favvybillionz Luxe | Custom Made Wear Atelier",
    description: "Your outfit, ready on the day you need it. Order custom made native wear and shirts online with locked delivery dates and 9-stage live progress tracking.",
    creator: "@primestitch",
  },
  icons: {
    icon: [
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
      { url: "/brand/favicon_io/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/favicon_io/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="min-h-dvh flex flex-col bg-surface text-on-surface antialiased selection:bg-accent-tape selection:text-primary w-full max-w-full overflow-x-hidden">
          <PrimeStitchProvider>
            <Header />
            <main className="flex-1 w-full max-w-full overflow-x-hidden pb-16 md:pb-0">{children}</main>
            <Footer />
            <MobileNav />
            <WhatsAppButton variant="floating" />
          </PrimeStitchProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
