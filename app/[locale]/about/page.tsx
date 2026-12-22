import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { breadcrumbSchema, pageMetadata, personSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata(locale, "/about", t("aboutTitle"), t("aboutDescription"), "/og/book.jpg");
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages.about" });
  const ta = await getTranslations({ locale, namespace: "author" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const timg = await getTranslations({ locale, namespace: "images" });

  const sections = [
    { title: t("missionTitle"), text: t("mission") },
    { title: t("pastoralTitle"), text: t("pastoral") },
    { title: t("familyTitle"), text: t("family") },
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            personSchema(),
            breadcrumbSchema(locale, [
              { name: tn("home"), path: "" },
              { name: tn("about"), path: "/about" },
            ]),
          ],
        }}
      />

      <section className="bg-white">
        <div className="container-site grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
          <Reveal>
            <div>
              <p className="eyebrow">{t("eyebrow")}</p>
              <h1 className="mt-2 font-serif text-4xl font-black text-primary sm:text-5xl">
                {t("title")}
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-ink">{t("intro")}</p>
              <p className="mt-4 leading-relaxed text-ink-soft">{ta("bio1")}</p>
              <p className="mt-3 leading-relaxed text-ink-soft">{ta("bio2")}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href="/order" className="btn-accent">
                  {t("ctaOrder")}
                </Link>
                <Link href="/contact" className="btn-outline">
                  {t("ctaContact")}
                </Link>
              </div>
            </div>
          </Reveal>
          <Reveal>
            <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-3xl shadow-sm">
              <Image
                src="/images/author-portrait.jpg"
                alt={timg("altAuthor")}
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 440px"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-bg">
        <div className="container-site grid gap-6 py-14 md:grid-cols-3 lg:py-20">
          {sections.map((section) => (
            <Reveal key={section.title}>
              <article className="card-soft h-full border-t-4 border-t-accent p-6">
                <h2 className="font-serif text-xl font-bold text-primary">
                  {section.title}
                </h2>
                <p className="mt-3 leading-relaxed text-ink-soft">{section.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative h-52 overflow-hidden sm:h-72">
        <Image
          src="/images/acacia-sunrise.jpg"
          alt={timg("altAcacia")}
          fill
          sizes="100vw"
          className="object-cover"
        />
      </section>
    </>
  );
}
