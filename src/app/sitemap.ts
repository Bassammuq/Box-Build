import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { seedProjects, seedServices } from "@/lib/data/seed";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://www.BoxBuild.info";

const staticPaths = [
  "",
  "/about",
  "/services",
  "/projects",
  "/contact",
  "/terms",
  "/privacy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of routing.locales) {
    for (const path of staticPaths) {
      entries.push({
        url: `${siteUrl}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1 : 0.8,
      });
    }

    for (const service of seedServices.filter((s) => s.is_published)) {
      entries.push({
        url: `${siteUrl}/${locale}/services/${service.slug}`,
        lastModified: new Date(service.updated_at),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }

    for (const project of seedProjects.filter((p) => p.is_published)) {
      entries.push({
        url: `${siteUrl}/${locale}/projects/${project.slug}`,
        lastModified: new Date(project.updated_at),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  return entries;
}