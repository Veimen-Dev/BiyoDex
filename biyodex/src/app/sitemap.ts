import type { MetadataRoute } from "next";
import { herbProfiles } from "@/features/herbdex/plants";

export default function sitemap(): MetadataRoute.Sitemap {
  if (process.env.VERCEL_ENV === "preview") return [];
  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null);
  if (!base) return [];

  const routes = ["", "/biodex", "/herbdex", "/geoscan", "/ecolab", "/research"];
  return [
    ...routes.map((route) => ({ url: `${base}${route}`, changeFrequency: "weekly" as const })),
    ...herbProfiles.flatMap((plant) => [
      { url: `${base}/biodex/${plant.slug}`, changeFrequency: "monthly" as const },
      { url: `${base}/herbdex/${plant.slug}`, changeFrequency: "monthly" as const },
    ]),
  ];
}
