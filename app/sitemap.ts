import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SEED_BOOKS, getBooks } from "@/lib/books";
import { PAGE_PATHS, absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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
        priority: path === "" ? 1 : path === "/books" ? 0.9 : path === "/order" ? 0.8 : 0.7,
        alternates: { languages },
      });
    }
  }

  let books = SEED_BOOKS;
  try {
    const fetched = await getBooks();
    if (fetched.length > 0) books = fetched;
  } catch {
    // Keep the seed book URLs when the sheet cannot be reached.
  }

  for (const book of books) {
    const path = `/books/${book.slug}`;
    const languages: Record<string, string> = {};
    for (const locale of routing.locales) {
      languages[locale] = absoluteUrl(locale, path);
    }
    languages["x-default"] = absoluteUrl(routing.defaultLocale, path);
    for (const locale of routing.locales) {
      entries.push({
        url: absoluteUrl(locale, path),
        lastModified,
        changeFrequency: "monthly",
        priority: book.featured ? 0.9 : 0.8,
        alternates: { languages },
      });
    }
  }

  return entries;
}
