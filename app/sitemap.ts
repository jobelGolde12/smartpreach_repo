import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://smartpreach.app";
  const now = new Date();
  return [
    { url: `${base}/welcome`, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/settings`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];
}
