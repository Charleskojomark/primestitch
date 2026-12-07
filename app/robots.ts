import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/designs",
          "/designs/",
          "/order",
          "/bulk",
          "/measurement/book",
          "/track",
          "/privacy",
          "/terms",
        ],
        disallow: [
          "/admin",
          "/tailor",
          "/measurer",
          "/staff",
          "/auth",
          "/account",
          "/checkout",
          "/order/success",
          "/api/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
