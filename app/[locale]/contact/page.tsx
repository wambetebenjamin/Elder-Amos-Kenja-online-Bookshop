import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  CONTACT_EMAIL,
  WHATSAPP_NUMBER,
  whatsappLink,
} from "@/lib/site";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { InquirySection } from "@/components/InquirySection";
import { Reveal } from "@/components/Reveal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata(locale, "/contact", t("contactTitle"), t("contactDescription"), "/og/book.jpg");
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages.contact" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const timg = await getTranslations({ locale, namespace: "images" });

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          ...breadcrumbSchema(locale, [
            { name: tn("home"), path: "" },
            { name: tn("contact"), path: "/contact" },
          ]),
        }}
      />

      <section className="bg-white">
        <div className="container-site py-20 lg:py-24">
          <Reveal>
            <div className="section-heading">
              <h1>{t("title")}</h1>
              <span className="section-dot" aria-hidden="true" />
              <p className="text-base leading-relaxed text-ink">{t("intro")}</p>
            </div>
          </Reveal>

          <div className="mt-10">
            <InquirySection locale={locale} showHeading={false} />
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <Reveal>
              <div className="card-template h-full px-5 py-8">
                <span className="icon-box" aria-hidden="true">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                </span>
                <h2 className="font-serif text-[22px] font-bold text-primary">
                  {t("basedTitle")}
                </h2>
                <p className="mt-3 leading-relaxed text-ink-soft">{t("basedText")}</p>
              </div>
            </Reveal>
            <Reveal>
              <div className="card-template h-full px-5 py-8">
                <span className="icon-box" aria-hidden="true">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
                </span>
                <h2 className="font-serif text-[22px] font-bold text-primary">
                  {t("emailLabel")}
                </h2>
                <p className="mt-3">
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="font-semibold break-all text-primary underline decoration-accent decoration-2 underline-offset-4"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </p>
                <h3 className="mt-5 font-serif text-[22px] font-bold text-primary">
                  {t("whatsappLabel")}
                </h3>
                <p className="mt-3">
                  <a
                    href={whatsappLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-primary underline decoration-accent decoration-2 underline-offset-4"
                  >
                    +{WHATSAPP_NUMBER}
                  </a>
                </p>
              </div>
            </Reveal>
            <Reveal>
              <div className="card-template h-full px-5 py-8">
                <span className="icon-box" aria-hidden="true">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                </span>
                <h2 className="font-serif text-[22px] font-bold text-primary">
                  {t("hoursTitle")}
                </h2>
                <p className="mt-3 leading-relaxed text-ink-soft">{t("hoursText")}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="relative h-52 overflow-hidden sm:h-72">
        <Image
          src="/images/mau-narok-road.jpg"
          alt={timg("altMauNarok")}
          fill
          sizes="100vw"
          className="object-cover"
        />
      </section>
    </>
  );
}
