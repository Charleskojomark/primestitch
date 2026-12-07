import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { PrimeStitchProvider } from "@/lib/store";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

import {
  BRAND_NAME,
  CAC_REGISTRATION_NUMBER,
  DEFAULT_OG_IMAGE,
  LEGAL_ENTITY_NAME,
  SITE_URL,
} from "@/lib/metadata";

const siteUrl = SITE_URL;

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": ["Organization", "LocalBusiness"],
  name: BRAND_NAME,
  legalName: LEGAL_ENTITY_NAME,
  url: siteUrl,
  logo: `${siteUrl}/icon.png`,
  image: `${siteUrl}${DEFAULT_OG_IMAGE}`,
  email: "primestitch@favvybillionz.studio",
  telephone: "+2349163303395",
  identifier: {
    "@type": "PropertyValue",
    propertyID: "CAC Business Registration Number",
    value: CAC_REGISTRATION_NUMBER,
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Aba",
    addressRegion: "Abia State",
    addressCountry: "NG",
  },
};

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
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "PrimeStitch by Favvybillionz Luxe | Custom Made Wear Atelier",
    description: "Your outfit, ready on the day you need it. Order custom made native wear and shirts online with locked delivery dates and 9-stage live progress tracking.",
    url: "/",
    siteName: "PrimeStitch",
    locale: "en_NG",
    type: "website",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "PrimeStitch — Your outfit, ready on the day you need it",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PrimeStitch by Favvybillionz Luxe | Custom Made Wear Atelier",
    description: "Your outfit, ready on the day you need it. Order custom made native wear and shirts online with locked delivery dates and 9-stage live progress tracking.",
    creator: "@primestitch",
    images: [DEFAULT_OG_IMAGE],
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
        <head>
          <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
          <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        </head>
        <body className="min-h-dvh flex flex-col bg-surface text-on-surface antialiased selection:bg-accent-tape selection:text-primary w-full max-w-full overflow-x-hidden">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
          />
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
