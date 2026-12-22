import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { bookSchema, breadcrumbSchema, pageMetadata } from "@/lib/seo";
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

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            bookSchema(locale, tm("orderDescription")),
            breadcrumbSchema(locale, [
              { name: tn("home"), path: "" },
              { name: tn("order"), path: "/order" },
            ]),
          ],
        }}
      />

      <section className="bg-white">
        <div className="container-site py-14 lg:py-20">
          <h1 className="sr-only">{tm("orderTitle")}</h1>
          <OrderSection />
        </div>
      </section>

      <section className="bg-bg-alt">
        <div className="container-site py-14 lg:py-20">
          <InquirySection locale={locale} />
        </div>
      </section>
    </>
  );
}
