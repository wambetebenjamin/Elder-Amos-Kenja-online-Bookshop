import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CONTACT_EMAIL, whatsappLink } from "@/lib/site";
import { getBooks, getFeaturedBook } from "@/lib/books";
import {
  authorGraphSchema,
  breadcrumbSchema,
  faqSchema,
  pageMetadata,
} from "@/lib/seo";
import { BookCard } from "@/components/BookCard";
import { OrderSection } from "@/components/OrderSection";
import { InquirySection } from "@/components/InquirySection";
import { LaunchGallery } from "@/components/LaunchGallery";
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
  return [1, 2, 3, 4, 5, 6, 7].map((n) => ({
    question: t(`q${n}`),
    answer: t(`a${n}`),
  }));
}

const roleIconProps = {
  width: 38,
  height: 38,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function UsersIcon() {
  return (
    <svg {...roleIconProps}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.9" />
      <path d="M16 3.1a4 4 0 0 1 0 7.8" />
    </svg>
  );
}

function OpenBookIcon() {
  return (
    <svg {...roleIconProps}>
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

function CompassIcon() {
  return (
    <svg {...roleIconProps}>
      <circle cx="12" cy="12" r="9" />
      <polygon points="16 8 13.5 13.5 8 16 10.5 10.5 16 8" />
    </svg>
  );
}

function MessagesIcon() {
  return (
    <svg {...roleIconProps}>
      <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z" />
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

  const [books, featuredBook] = await Promise.all([getBooks(), getFeaturedBook()]);
  const tAuthor = await getTranslations({ locale, namespace: "author" });
  const tBooks = await getTranslations({ locale, namespace: "books" });
  const tBook = await getTranslations({ locale, namespace: "book" });
  const tQuote = await getTranslations({ locale, namespace: "quote" });
  const tFaq = await getTranslations({ locale, namespace: "faq" });
  const tNav = await getTranslations({ locale, namespace: "nav" });

  const faqs = faqItems((key: string) => tFaq(key));

  const roles = [
    { label: tAuthor("roleFather"), Icon: UsersIcon },
    { label: tAuthor("roleChaplain"), Icon: OpenBookIcon },
    { label: tAuthor("roleYouth"), Icon: CompassIcon },
    { label: tAuthor("roleParents"), Icon: MessagesIcon },
  ];

  const authorRoles = roles.map((role) => role.label);

  return (
    <>
      <JsonLd data={authorGraphSchema(locale, books)} />
      <JsonLd data={{ "@context": "https://schema.org", ...faqSchema(faqs) }} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          ...breadcrumbSchema(locale, [{ name: tNav("home"), path: "" }]),
        }}
      />

      {/* Full bleed hero: wide poster artwork covers the entire hero background.
          Phones get a portrait version of the same artwork so nothing is cropped away. */}
      <section className="relative overflow-hidden bg-[#fdf3e7]">
        <Image
          src="/images/hero-mobile.jpg"
          alt={tAuthor("heroPosterAlt")}
          fill
          priority
          quality={90}
          sizes="(max-width: 639px) 100vw, 0vw"
          className="hero-kenburns object-cover object-center sm:hidden"
        />
        <Image
          src="/images/hero-background.jpg"
          alt={tAuthor("heroPosterAlt")}
          fill
          priority
          quality={90}
          sizes="(max-width: 639px) 0vw, 100vw"
          className="hero-kenburns hidden object-cover object-[72%_50%] sm:block sm:object-[64%_50%] lg:object-[50%_50%]"
        />
        <div
          className={`absolute inset-0 ${
            locale === "ar"
              ? "bg-gradient-to-l from-black/70 via-black/40 to-transparent"
              : "bg-gradient-to-r from-black/70 via-black/40 to-transparent"
          }`}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 top-0 h-[62%] bg-gradient-to-b from-black/60 via-black/25 to-transparent sm:hidden"
          aria-hidden="true"
        />
        <div className="container-site relative flex min-h-[640px] items-center pt-32 pb-24 lg:min-h-[720px]">
          <div className="max-w-2xl">
            <p className="animate-rise text-xs font-bold tracking-[0.22em] text-[#f8f8f8] uppercase">
              {tAuthor("heroEyebrow")}
            </p>
            <h1 className="animate-rise animate-rise-delay-1 mt-3 font-serif text-5xl leading-tight font-bold text-white">
              {tAuthor("heroTitle")}
            </h1>
            <p className="animate-rise animate-rise-delay-2 mt-5 max-w-xl text-base leading-relaxed text-white">
              {tAuthor("heroText")}
            </p>
            <div className="animate-rise animate-rise-delay-3 mt-5 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
              <a href="#books" className="btn-hero">
                {tAuthor("heroCtaBooks")}
              </a>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-light"
              >
                WhatsApp
              </a>
            </div>
            <span className="animate-rise animate-rise-delay-4 mt-2.5 block text-sm text-[#f8f8f8]">
              {tAuthor("heroNote")}
            </span>
          </div>
        </div>
      </section>

      {/* Template counter block pattern, using the author roles without invented numbers. */}
      <section className="bg-white">
        <div className="container-site pt-[70px] pb-[50px]">
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {roles.map((role, index) => (
              <Reveal key={role.label} delay={index * 90}>
                <div className="mx-auto w-full max-w-[220px] border border-line px-3 pb-5 text-center">
                  <span className="-mt-7 inline-block bg-white px-3 text-accent">
                    <role.Icon />
                  </span>
                  <h2 className="mt-3 text-lg leading-snug font-bold text-[#333333]">
                    {role.label}
                  </h2>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Template book overview section, now presenting all books by the author. */}
      <section id="books" className="scroll-mt-20 bg-bg-alt">
        <div className="container-site py-[100px]">
          <Reveal>
            <div className="section-heading">
              <p className="eyebrow">{tBooks("eyebrow")}</p>
              <h2>{tBooks("heading")}</h2>
              <span className="section-dot" aria-hidden="true" />
              <p className="leading-relaxed text-ink-soft">{tBooks("intro")}</p>
            </div>
          </Reveal>

          <div className="mt-[70px] grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <BookCard key={book.slug} book={book} locale={locale} />
            ))}
          </div>

          <Reveal>
            <p className="mt-10 text-center font-semibold text-ink-soft">
              {tBooks("newBooksNote")}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Template video review band pattern with the featured book quote. */}
      <section className="relative overflow-hidden">
        <Image
          src="/images/savanna-sunset-kenya.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-accent opacity-[0.84]" aria-hidden="true" />
        <div className="container-site relative py-[150px] text-center">
          <Reveal>
            <p className="text-xs font-bold tracking-[0.24em] text-white uppercase">
              {featuredBook.title}
            </p>
            <h2 className="mt-3 font-serif text-3xl font-bold text-white sm:text-[2rem]">
              {tBook("heading")}
            </h2>
            <span className="section-dot bg-[#f8f8f8]" aria-hidden="true" />
            <blockquote className="mx-auto max-w-3xl font-serif text-2xl leading-relaxed font-bold text-white sm:text-[2rem]">
              {tQuote("text")}
            </blockquote>
            <p className="mt-6 text-xs font-bold tracking-[0.24em] text-[#f8f8f8] uppercase">
              {tQuote("attribution")}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Template author section. */}
      <section id="author" className="scroll-mt-20 bg-white">
        <div className="container-site py-[100px]">
          <Reveal>
            <div className="section-heading">
              <h2>{tAuthor("heading")}</h2>
              <span className="section-dot" aria-hidden="true" />
            </div>
          </Reveal>

          <div className="mt-[50px] grid items-start gap-10 lg:grid-cols-2">
            <Reveal>
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <Image
                  src="/images/author-portrait.jpg"
                  alt={tAuthor("imageAlt")}
                  fill
                  sizes="(max-width: 1024px) 100vw, 540px"
                  className="object-cover object-top"
                />
              </div>
            </Reveal>
            <Reveal>
              <div className="mt-5">
                <h3 className="border-b border-line pb-2.5 font-serif text-[26px] font-bold text-primary">
                  Amos Kenja
                </h3>
                <p className="mt-5 leading-relaxed text-ink-soft">{tAuthor("bio1")}</p>
                <p className="mt-4 leading-relaxed text-ink-soft">{tAuthor("bio2")}</p>
                <ul className="mt-5 space-y-2">
                  {authorRoles.map((role) => (
                    <li key={role} className="list-none font-semibold text-primary">
                      {role}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex items-center gap-2.5">
                  <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="social-square">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.2 1.2-1.7 1.2-.4.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.1.5.2.6.4 0 .1 0 .7-.2 1.1Z" />
                    </svg>
                  </a>
                  <a href={`mailto:${CONTACT_EMAIL}`} aria-label={CONTACT_EMAIL} className="social-square">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </svg>
                  </a>
                </div>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Link href="/about" className="btn-outline">
                    {tAuthor("ctaAbout")}
                  </Link>
                  <Link href={`/books/${featuredBook.slug}`} className="btn-primary">
                    {tBooks("viewBook")}: {featuredBook.title}
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <LaunchGallery locale={locale} />

      {/* Template pricing section with the featured book order form. */}
      <section id="order" className="scroll-mt-20 bg-bg-alt">
        <div className="container-site py-[100px]">
          <OrderSection
            slug={featuredBook.slug}
            title={featuredBook.title}
            priceKes={featuredBook.priceKes}
            ebookAvailable={featuredBook.ebookAvailable}
          />
        </div>
      </section>

      {/* Template contact section. */}
      <section id="inquire" className="scroll-mt-20 bg-white">
        <div className="container-site py-[100px]">
          <InquirySection locale={locale} />
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 bg-bg-alt">
        <div className="container-site max-w-3xl py-[100px]">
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
    </>
  );
}
