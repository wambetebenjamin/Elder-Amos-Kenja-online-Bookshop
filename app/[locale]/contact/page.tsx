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
        <div className="container-site py-14 lg:py-20">
          <Reveal>
            <p className="eyebrow">{t("eyebrow")}</p>
            <h1 className="mt-2 max-w-2xl font-serif text-4xl font-black text-primary sm:text-5xl">
              {t("title")}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink">
              {t("intro")}
            </p>
          </Reveal>

          <div className="mt-10">
            <InquirySection locale={locale} showHeading={false} />
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <Reveal>
              <div className="card-soft h-full p-6">
                <h2 className="font-serif text-xl font-bold text-primary">
                  {t("basedTitle")}
                </h2>
                <p className="mt-3 leading-relaxed text-ink-soft">{t("basedText")}</p>
              </div>
            </Reveal>
            <Reveal>
              <div className="card-soft h-full p-6">
                <h2 className="font-serif text-xl font-bold text-primary">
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
                <h3 className="mt-5 font-serif text-xl font-bold text-primary">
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
              <div className="card-soft h-full p-6">
                <h2 className="font-serif text-xl font-bold text-primary">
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
