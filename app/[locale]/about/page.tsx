import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CONTACT_EMAIL, whatsappLink } from "@/lib/site";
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

const iconProps = {
  width: 26,
  height: 26,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function TargetIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg {...iconProps}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.9" />
      <path d="M16 3.1a4 4 0 0 1 0 7.8" />
    </svg>
  );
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
    { title: t("missionTitle"), text: t("mission"), Icon: TargetIcon },
    { title: t("pastoralTitle"), text: t("pastoral"), Icon: BookIcon },
    { title: t("familyTitle"), text: t("family"), Icon: UsersIcon },
  ];

  const roles = [
    ta("roleFather"),
    ta("roleChaplain"),
    ta("roleYouth"),
    ta("roleParents"),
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
        <div className="container-site py-20 lg:py-24">
          <Reveal>
            <div className="section-heading">
              <h1>{t("title")}</h1>
              <span className="section-dot" aria-hidden="true" />
              <p className="text-base leading-relaxed text-ink">{t("intro")}</p>
            </div>
          </Reveal>

          <div className="mt-12 grid items-start gap-10 lg:grid-cols-2">
            <Reveal>
              <div className="relative aspect-[4/3] w-full overflow-hidden lg:aspect-[4/5] xl:aspect-[4/3]">
                <Image
                  src="/images/author-portrait.jpg"
                  alt={timg("altAuthor")}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 540px"
                  className="object-cover"
                />
              </div>
            </Reveal>
            <Reveal>
              <div>
                <h2 className="border-b border-line pb-2.5 font-serif text-[26px] font-bold text-primary">
                  Amos Kenja
                </h2>
                <p className="mt-5 leading-relaxed text-ink-soft">{ta("bio1")}</p>
                <p className="mt-4 leading-relaxed text-ink-soft">{ta("bio2")}</p>
                <ul className="mt-5 space-y-2">
                  {roles.map((role) => (
                    <li key={role} className="flex items-start gap-3 font-semibold text-primary">
                      <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 bg-accent" />
                      <span>{role}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex items-center gap-2">
                  <a
                    href={whatsappLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    className="inline-flex h-9 w-9 items-center justify-center bg-accent text-white transition-colors hover:bg-primary"
                  >
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.2 1.2-1.7 1.2-.4.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.1.5.2.6.4 0 .1 0 .7-.2 1.1Z" />
                    </svg>
                  </a>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    aria-label={CONTACT_EMAIL}
                    className="inline-flex h-9 w-9 items-center justify-center bg-accent text-white transition-colors hover:bg-primary"
                  >
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </svg>
                  </a>
                </div>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Link href="/order" className="btn-primary">
                    {t("ctaOrder")}
                  </Link>
                  <Link href="/contact" className="btn-outline">
                    {t("ctaContact")}
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-bg-alt">
        <div className="container-site grid gap-6 py-20 md:grid-cols-3 lg:py-24">
          {sections.map((section) => (
            <Reveal key={section.title}>
              <article className="card-template h-full px-5 py-8">
                <span className="icon-box">
                  <section.Icon />
                </span>
                <h2 className="font-serif text-[22px] font-bold text-primary">
                  {section.title}
                </h2>
                <p className="mt-4 leading-relaxed text-ink-soft">{section.text}</p>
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
