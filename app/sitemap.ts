import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { PAGE_PATHS, absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const path of PAGE_PATHS) {
    const languages: Record<string, string> = {};
    for (const locale of routing.locales) {
      languages[locale] = absoluteUrl(locale, path);
    }
    languages["x-default"] = absoluteUrl(routing.defaultLocale, path);

    for (const locale of routing.locales) {
      entries.push({
        url: absoluteUrl(locale, path),
        lastModified,
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1 : path === "/order" ? 0.9 : 0.7,
        alternates: { languages },
      });
    }
  }

  return entries;
}
