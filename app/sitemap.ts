import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/metadata";
import { INITIAL_DESIGNS } from "@/lib/data";
import { getDesigns } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/designs",
    "/order",
    "/bulk",
    "/measurement/book",
    "/track",
    "/privacy",
    "/terms",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : path === "/designs" ? 0.9 : 0.8,
  }));

  let designIds = INITIAL_DESIGNS.map((d) => d.id);
  try {
    const dbDesigns = await getDesigns();
    if (Array.isArray(dbDesigns) && dbDesigns.length > 0) {
      designIds = Array.from(new Set([...dbDesigns.map((d) => d.id), ...designIds]));
    }
  } catch {
    // Fallback to static catalog IDs cleanly
  }

  const designRoutes = designIds.map((id) => ({
    url: `${SITE_URL}/designs/${id}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  return [...staticRoutes, ...designRoutes];
}
