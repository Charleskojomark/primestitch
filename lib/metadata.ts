import type { Metadata } from "next";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://primestitch.favvybillionz.studio";

export const BRAND_NAME = "PrimeStitch";
export const LEGAL_ENTITY_NAME = "PrimeStitch by Favvybillionz Luxe";
export const CAC_REGISTRATION_NUMBER = "10053201";
export const DEFAULT_OG_IMAGE = "/opengraph-image";

export interface BuildPageMetadataOptions {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  noIndex?: boolean;
  keywords?: string[];
}

/**
 * Transforms a raw Cloudinary garment URL into an exact 1200x630 Open Graph crop
 * focused cleanly around the subject while falling back to the raw URL otherwise.
 */
export function toOpenGraphImageUrl(url?: string): string {
  if (!url) return DEFAULT_OG_IMAGE;
  if (url.includes("res.cloudinary.com/") && url.includes("/image/upload/")) {
    return url.replace(
      "/image/upload/",
      "/image/upload/c_fill,g_auto,w_1200,h_630,f_jpg,q_auto/"
    );
  }
  return url;
}

/**
 * Builds consistent route metadata including canonical URL, Open Graph,
 * Twitter Summary Large Image cards, and optional noindex directives.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  image,
  imageAlt,
  type = "website",
  noIndex = false,
  keywords,
}: BuildPageMetadataOptions): Metadata {
  const fullTitle = title.includes(BRAND_NAME) ? title : `${title} | ${BRAND_NAME}`;
  const ogImageUrl = image ? toOpenGraphImageUrl(image) : DEFAULT_OG_IMAGE;
  const isDefaultOg = ogImageUrl === DEFAULT_OG_IMAGE;

  const ogImages = [
    {
      url: ogImageUrl,
      ...(isDefaultOg || ogImageUrl.includes("w_1200,h_630")
        ? { width: 1200, height: 630 }
        : {}),
      alt: imageAlt || fullTitle,
    },
  ];

  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical: path,
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {
          robots: {
            index: true,
            follow: true,
          },
        }),
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: BRAND_NAME,
      locale: "en_NG",
      type,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      creator: "@primestitch",
      images: [ogImageUrl],
    },
  };
}
