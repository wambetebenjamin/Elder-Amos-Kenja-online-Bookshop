import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getFeaturedBook } from "@/lib/books";
import {
  bookSchemaForBook,
  breadcrumbSchema,
  pageMetadata,
} from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { OrderSection } from "@/components/OrderSection";
import { InquirySection } from "@/components/InquirySection";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata(locale, "/order", t("orderTitle"), t("orderDescription"), "/og/order.jpg");
}

export default async function OrderPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const tm = await getTranslations({ locale, namespace: "meta" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const featuredBook = await getFeaturedBook();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            bookSchemaForBook(locale, featuredBook),
            breadcrumbSchema(locale, [
              { name: tn("home"), path: "" },
              { name: tn("books"), path: "/books" },
              { name: tn("order"), path: "/order" },
            ]),
          ],
        }}
      />

      <section className="bg-bg-alt">
        <div className="container-site py-[100px]">
          <h1 className="sr-only">{tm("orderTitle")}</h1>
          <OrderSection
            slug={featuredBook.slug}
            title={featuredBook.title}
            priceKes={featuredBook.priceKes}
            ebookAvailable={featuredBook.ebookAvailable}
          />
        </div>
      </section>

      <section className="bg-white">
        <div className="container-site py-[100px]">
          <InquirySection locale={locale} />
        </div>
      </section>
    </>
  );
}
