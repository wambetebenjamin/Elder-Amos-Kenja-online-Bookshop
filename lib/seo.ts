import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import {
  AUTHOR_NAME,
  BOOK_ISBN,
  BOOK_PRICE_KES,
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

export function personSchema() {
  return {
    "@type": "Person",
    name: AUTHOR_NAME,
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
  const offers: Record<string, unknown> = {
    "@type": "Offer",
    url: absoluteUrl(locale, "/order"),
    priceCurrency: "KES",
    availability: "https://schema.org/InStock",
    seller: {
      "@type": "Person",
      name: AUTHOR_NAME,
    },
  };
  if (BOOK_PRICE_KES !== null) {
    offers.price = BOOK_PRICE_KES.toFixed(2);
  }

  return {
    "@type": "Book",
    name: SITE_NAME,
    author: personSchema(),
    inLanguage: locale,
    isbn: BOOK_ISBN,
    description,
    image: `${SITE_URL}/og/book.jpg`,
    offers,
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
  return {
    "@context": "https://schema.org",
    "@graph": [bookSchema(locale, description), personSchema()],
  };
}
