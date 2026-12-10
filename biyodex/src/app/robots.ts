import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV === "preview") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined);
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    ...(base ? { sitemap: `${base}/sitemap.xml` } : {}),
  };
}
