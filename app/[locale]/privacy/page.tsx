import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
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
  return pageMetadata(locale, "/privacy", t("privacyTitle"), t("privacyDescription"));
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages.privacy" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const tm = await getTranslations({ locale, namespace: "meta" });

  const sections = [1, 2, 3, 4].map((n) => ({
    title: t(`p${n}t`),
    text: t(`p${n}`),
  }));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          ...breadcrumbSchema(locale, [
            { name: tn("home"), path: "" },
            { name: tm("privacyTitle").split("|")[0]?.trim() ?? "", path: "/privacy" },
          ]),
        }}
      />
      <section className="bg-white">
        <div className="container-site max-w-3xl py-14 lg:py-20">
          <Reveal>
            <h1 className="font-serif text-4xl font-bold text-primary">
              {t("title")}
            </h1>
            <span className="section-dot section-dot-left" aria-hidden="true" />
            <p className="mt-3 font-semibold text-ink-soft">{t("updated")}</p>
          </Reveal>
          <div className="mt-10 space-y-8">
            {sections.map((section) => (
              <Reveal key={section.title}>
                <section>
                  <h2 className="font-serif text-2xl font-bold text-primary">
                    {section.title}
                  </h2>
                  <p className="mt-3 leading-relaxed text-ink-soft">
                    {section.text}
                  </p>
                </section>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
