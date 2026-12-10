import type { MetadataRoute } from "next";
import { getHerbDexRecords, getPlantRecords } from "@/lib/biodiversity";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.VERCEL_ENV === "preview") return [];
  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null);
  if (!base) return [];

  const routes = ["", "/biodex", "/herbdex", "/geoscan", "/ecolab", "/research"];
  const [species, medicinalPlants] = await Promise.all([getPlantRecords(), getHerbDexRecords()]);
  return [
    ...routes.map((route) => ({ url: `${base}${route}`, changeFrequency: "weekly" as const })),
    ...species.map((plant) => ({ url: `${base}/biodex/${plant.slug}`, changeFrequency: "monthly" as const })),
    ...medicinalPlants.map((plant) => ({ url: `${base}/herbdex/${plant.slug}`, changeFrequency: "monthly" as const })),
  ];
}
