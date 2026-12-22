import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getBooks } from "@/lib/books";
import { breadcrumbSchema, booksItemListSchema, pageMetadata } from "@/lib/seo";
import { BookCard } from "@/components/BookCard";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata(locale, "/books", t("booksTitle"), t("booksDescription"), "/og/book.jpg");
}

export default async function BooksPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const books = await getBooks();
  const t = await getTranslations({ locale, namespace: "books" });
  const tn = await getTranslations({ locale, namespace: "nav" });

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            booksItemListSchema(locale, books),
            breadcrumbSchema(locale, [
              { name: tn("home"), path: "" },
              { name: tn("books"), path: "/books" },
            ]),
          ],
        }}
      />

      <section className="bg-white">
        <div className="container-site py-[100px]">
          <Reveal>
            <div className="section-heading">
              <p className="eyebrow">{t("eyebrow")}</p>
              <h1>{t("heading")}</h1>
              <span className="section-dot" aria-hidden="true" />
              <p className="leading-relaxed text-primary">{t("intro")}</p>
            </div>
          </Reveal>

          {books.length > 0 ? (
            <div className="mt-[70px] grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {books.map((book) => (
                <BookCard key={book.slug} book={book} locale={locale} />
              ))}
            </div>
          ) : (
            <p className="mt-12 text-center font-semibold text-ink-soft">{t("emptyText")}</p>
          )}

          <Reveal>
            <p className="mt-10 text-center font-semibold text-ink-soft">{t("newBooksNote")}</p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
