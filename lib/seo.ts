import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import type { Book } from "./books";
import {
  AUTHOR_NAME,
  BOOK_ISBN,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
} from "./site";

export function pageMetadata(
  locale: string,
  path: string,
  title: string,
  description: string,
  ogImage = "/og/home.jpg",
): Metadata {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) {
    languages[l] = absoluteUrl(l, path);
  }
  languages["x-default"] = absoluteUrl(routing.defaultLocale, path);

  return {
    title,
    description,
    alternates: {
      canonical: absoluteUrl(locale, path),
      languages,
    },
    openGraph: {
      type: "website",
      locale,
      url: absoluteUrl(locale, path),
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: `${SITE_URL}${ogImage}`,
          width: 1200,
          height: 800,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${SITE_URL}${ogImage}`],
    },
    robots: { index: true, follow: true },
  };
}

export function personSchema(locale = "en") {
  return {
    "@type": "Person",
    name: AUTHOR_NAME,
    url: absoluteUrl(locale, ""),
    image: `${SITE_URL}/images/author-portrait.jpg`,
    jobTitle: "Author, school chaplain and youth minister",
    nationality: "Kenyan",
    address: {
      "@type": "PostalAddress",
      addressCountry: "KE",
    },
    knowsAbout: [
      "Christian parenting",
      "Family faith formation",
      "Youth ministry",
      "Chaplaincy",
    ],
  };
}

export function bookSchema(locale: string, description: string) {
  return {
    "@type": "Book",
    name: "Hold the Little Hands",
    author: personSchema(locale),
    inLanguage: locale,
    isbn: BOOK_ISBN,
    description,
    image: `${SITE_URL}/og/book.jpg`,
  };
}

export function bookSchemaForBook(locale: string, book: Book) {
  const offers: Record<string, unknown> = {
    "@type": "Offer",
    url: absoluteUrl(locale, `/books/${book.slug}`),
    priceCurrency: "KES",
    availability:
      book.status === "coming-soon"
        ? "https://schema.org/PreOrder"
        : "https://schema.org/InStock",
    seller: {
      "@type": "Person",
      name: book.authorName,
    },
  };
  if (book.priceKes !== null) {
    offers.price = book.priceKes.toFixed(2);
  }

  return {
    "@type": "Book",
    name: book.title,
    author: {
      "@type": "Person",
      name: book.authorName,
    },
    inLanguage: locale,
    isbn: book.isbn,
    description: book.description,
    image: book.coverUrl ?? `${SITE_URL}/og/book.jpg`,
    offers,
  };
}

export function booksItemListSchema(locale: string, books: Book[]) {
  return {
    "@type": "ItemList",
    itemListElement: books.map((book, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(locale, `/books/${book.slug}`),
      name: book.title,
    })),
  };
}

export function breadcrumbSchema(
  locale: string,
  items: { name: string; path: string }[],
) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(locale, item.path),
    })),
  };
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function graphSchema(locale: string, description: string) {
  void description;
  return {
    "@context": "https://schema.org",
    "@graph": [personSchema(locale)],
  };
}

export function authorGraphSchema(locale: string, books: Book[]) {
  const featured = books.find((book) => book.featured) ?? books[0];
  return {
    "@context": "https://schema.org",
    "@graph": [
      personSchema(locale),
      booksItemListSchema(locale, books),
      ...(featured ? [bookSchemaForBook(locale, featured)] : []),
    ],
  };
}
