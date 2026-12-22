import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { whatsappLink } from "@/lib/site";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata(locale, "/resources", t("resourcesTitle"), t("resourcesDescription"), "/og/home.jpg");
}

export default async function ResourcesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages.resources" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const th = await getTranslations({ locale, namespace: "hero" });

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          ...breadcrumbSchema(locale, [
            { name: tn("home"), path: "" },
            { name: tn("resources"), path: "/resources" },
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

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <Reveal>
              <div className="card-template h-full px-6 py-10">
                <span className="icon-box" aria-hidden="true">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></svg>
                </span>
                <h2 className="font-serif text-[22px] font-bold text-primary">
                  {t("comingTitle")}
                </h2>
                <p className="mt-3 leading-relaxed text-ink-soft">
                  {t("comingText")}
                </p>
                <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
                  <Link href="/order" className="btn-primary">
                    {tn("order")}
                  </Link>
                  <a
                    href={whatsappLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline"
                  >
                    {th("ctaWhatsApp")}
                  </a>
                </div>
              </div>
            </Reveal>

            <Reveal>
              <div className="flex h-full flex-col justify-center bg-primary px-6 py-10 text-center">
                <h2 className="text-xs font-bold tracking-[0.22em] text-accent uppercase">
                  {t("verseTitle")}
                </h2>
                <p className="mt-4 font-serif text-2xl leading-relaxed font-bold text-white italic">
                  {t("verseText")}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="relative h-64 overflow-hidden sm:h-96">
        <Image
          src="/images/wilderness-dirt-road.jpg"
          alt={t("imageAlt")}
          fill
          sizes="100vw"
          className="object-cover"
        />
      </section>
    </>
  );
}
