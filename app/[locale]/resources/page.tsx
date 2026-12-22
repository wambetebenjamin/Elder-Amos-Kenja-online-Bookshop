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

      <section className="bg-bg">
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

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <Reveal>
              <div className="card-soft h-full border-t-4 border-t-accent p-7">
                <h2 className="font-serif text-2xl font-bold text-primary">
                  {t("comingTitle")}
                </h2>
                <p className="mt-3 leading-relaxed text-ink-soft">
                  {t("comingText")}
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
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
              <div className="h-full rounded-3xl bg-primary p-7">
                <h2 className="text-xs font-bold tracking-[0.22em] text-accent uppercase">
                  {t("verseTitle")}
                </h2>
                <p className="mt-4 font-serif text-2xl leading-relaxed font-bold text-bg italic">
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
