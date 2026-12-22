import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CONTACT_EMAIL, whatsappLink } from "@/lib/site";
import {
  breadcrumbSchema,
  faqSchema,
  graphSchema,
  pageMetadata,
} from "@/lib/seo";
import { BookMockup } from "@/components/BookMockup";
import { OrderSection } from "@/components/OrderSection";
import { InquirySection } from "@/components/InquirySection";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata(locale, "", t("homeTitle"), t("homeDescription"), "/og/home.jpg");
}

function faqItems(t: (key: string) => string) {
  return [1, 2, 3, 4, 5, 6].map((n) => ({
    question: t(`q${n}`),
    answer: t(`a${n}`),
  }));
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

function SunriseIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 9a4 4 0 0 1 4 4H8a4 4 0 0 1 4-4Z" />
      <path d="M2 18h20" />
      <path d="M5 21h14" />
      <path d="M12 3v2" />
      <path d="m5.6 5.6 1.4 1.4" />
      <path d="m18.4 5.6-1.4 1.4" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg {...iconProps}>
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z" />
    </svg>
  );
}

function CompassIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <polygon points="16 8 13.5 13.5 8 16 10.5 10.5 16 8" />
    </svg>
  );
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const tHero = await getTranslations({ locale, namespace: "hero" });
  const tBook = await getTranslations({ locale, namespace: "book" });
  const tQuote = await getTranslations({ locale, namespace: "quote" });
  const tAuthor = await getTranslations({ locale, namespace: "author" });
  const tFaq = await getTranslations({ locale, namespace: "faq" });
  const tMeta = await getTranslations({ locale, namespace: "meta" });
  const tNav = await getTranslations({ locale, namespace: "nav" });
  const tImages = await getTranslations({ locale, namespace: "images" });

  const faqs = faqItems((key: string) => tFaq(key));

  const cards = [
    { title: tBook("c1t"), text: tBook("c1x"), Icon: SunriseIcon },
    { title: tBook("c2t"), text: tBook("c2x"), Icon: HeartIcon },
    { title: tBook("c3t"), text: tBook("c3x"), Icon: CompassIcon },
  ];

  const roles = [
    tAuthor("roleFather"),
    tAuthor("roleChaplain"),
    tAuthor("roleYouth"),
    tAuthor("roleParents"),
  ];

  return (
    <>
      <JsonLd data={graphSchema(locale, tMeta("homeDescription"))} />
      <JsonLd data={{ "@context": "https://schema.org", ...faqSchema(faqs) }} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          ...breadcrumbSchema(locale, [{ name: tNav("home"), path: "" }]),
        }}
      />

      {/* Hero: Kindle template solid band with ebook on the right */}
      <section className="bg-primary">
        <div className="container-site grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
          <Reveal>
            <div>
              <p className="text-xs font-bold tracking-[0.22em] text-accent uppercase">
                {tHero("eyebrow")}
              </p>
              <h1 className="mt-3 font-serif text-4xl leading-tight font-bold text-white sm:text-5xl">
                {tHero("title")}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
                {tHero("subtitle")}
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a href="#order" className="btn-accent">
                  {tHero("ctaOrder")}
                </a>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-light"
                >
                  {tHero("ctaWhatsApp")}
                </a>
              </div>
              <span className="mt-4 block text-sm text-white/75">
                {tHero("note")}
              </span>
            </div>
          </Reveal>

          <Reveal>
            <div className="mx-auto w-full max-w-[290px] sm:max-w-[320px]">
              <BookMockup locale={locale} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Book overview: Kindle template heading area and icon cards */}
      <section id="about-book" className="scroll-mt-20 bg-bg-alt">
        <div className="container-site py-20 lg:py-24">
          <Reveal>
            <div className="section-heading">
              <h2>{tBook("heading")}</h2>
              <span className="section-dot" aria-hidden="true" />
              <p className="text-base leading-relaxed text-ink">{tBook("intro1")}</p>
              <p className="mt-4 leading-relaxed text-ink-soft">{tBook("intro2")}</p>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {cards.map((card) => (
              <Reveal key={card.title}>
                <article className="card-template h-full px-5 py-8">
                  <span className="icon-box">
                    <card.Icon />
                  </span>
                  <h3 className="font-serif text-[22px] font-bold text-primary">
                    {card.title}
                  </h3>
                  <p className="mt-4 leading-relaxed text-ink-soft">{card.text}</p>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <figure className="mx-auto mt-14 max-w-2xl">
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src="/images/woman-carrying-water.jpg"
                  alt={tBook("imageAlt")}
                  fill
                  sizes="(max-width: 1024px) 100vw, 672px"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-3 text-center text-sm text-ink-soft italic">
                {tBook("imageCaption")}
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* Quote: Kindle template fixed image band with solid overlay */}
      <section className="relative overflow-hidden">
        <Image
          src="/images/savanna-sunset-kenya.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-primary/85" aria-hidden="true" />
        <div className="container-site relative py-24 text-center lg:py-[150px]">
          <Reveal>
            <span className="section-dot" aria-hidden="true" />
            <blockquote className="mx-auto max-w-3xl font-serif text-2xl leading-relaxed font-bold text-white italic sm:text-[2rem]">
              {tQuote("text")}
            </blockquote>
            <p className="mt-6 text-xs font-bold tracking-[0.24em] text-accent uppercase">
              {tQuote("attribution")}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Author: Kindle template author block */}
      <section id="author" className="scroll-mt-20 bg-white">
        <div className="container-site py-20 lg:py-24">
          <Reveal>
            <div className="section-heading">
              <h2>{tAuthor("heading")}</h2>
              <span className="section-dot" aria-hidden="true" />
            </div>
          </Reveal>

          <div className="mt-12 grid items-start gap-10 lg:grid-cols-2">
            <Reveal>
              <div className="relative aspect-[4/3] w-full overflow-hidden lg:aspect-[4/5] xl:aspect-[4/3]">
                <Image
                  src="/images/author-portrait.jpg"
                  alt={tAuthor("imageAlt")}
                  fill
                  sizes="(max-width: 1024px) 100vw, 540px"
                  className="object-cover"
                />
              </div>
            </Reveal>
            <Reveal>
              <div>
                <h3 className="border-b border-line pb-2.5 font-serif text-[26px] font-bold text-primary">
                  Amos Kenja
                </h3>
                <p className="mt-5 leading-relaxed text-ink-soft">{tAuthor("bio1")}</p>
                <p className="mt-4 leading-relaxed text-ink-soft">{tAuthor("bio2")}</p>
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
                <Link href="/about" className="btn-outline mt-8">
                  {tAuthor("ctaAbout")}
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Order: Kindle template pricing section */}
      <section id="order" className="scroll-mt-20 bg-bg-alt">
        <div className="container-site py-20 lg:py-24">
          <OrderSection />
        </div>
      </section>

      {/* Inquiry: Kindle template contact section */}
      <section id="inquire" className="scroll-mt-20 bg-white">
        <div className="container-site py-20 lg:py-24">
          <InquirySection locale={locale} />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 bg-bg-alt">
        <div className="container-site max-w-3xl py-20 lg:py-24">
          <Reveal>
            <div className="section-heading">
              <h2>{tFaq("heading")}</h2>
              <span className="section-dot" aria-hidden="true" />
              <p className="text-ink-soft">{tFaq("intro")}</p>
            </div>
          </Reveal>
          <div className="mt-10">
            <FaqAccordion items={faqs} />
          </div>
        </div>
      </section>

      {/* Closing landscape strip */}
      <section className="relative h-52 overflow-hidden sm:h-72">
        <Image
          src="/images/wilderness-dirt-road.jpg"
          alt={tImages("altWildernessRoad")}
          fill
          sizes="100vw"
          className="object-cover"
        />
      </section>
    </>
  );
}
