import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { whatsappLink } from "@/lib/site";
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

function faqItems(t: {
  (key: string): string;
}) {
  return [1, 2, 3, 4, 5, 6].map((n) => ({
    question: t(`q${n}`),
    answer: t(`a${n}`),
  }));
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
    { title: tBook("c1t"), text: tBook("c1x") },
    { title: tBook("c2t"), text: tBook("c2x") },
    { title: tBook("c3t"), text: tBook("c3x") },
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

      {/* Hero */}
      <section className="overflow-hidden bg-bg">
        <div className="container-site grid gap-10 pt-12 pb-16 lg:grid-cols-2 lg:items-center lg:pt-20 lg:pb-24">
          <Reveal>
            <div>
              <p className="eyebrow">{tHero("eyebrow")}</p>
              <h1 className="mt-3 font-serif text-4xl leading-tight font-black text-primary sm:text-5xl lg:text-6xl">
                {tHero("title")}
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink sm:text-xl">
                {tHero("subtitle")}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a href="#order" className="btn-accent">
                  {tHero("ctaOrder")}
                </a>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline"
                >
                  {tHero("ctaWhatsApp")}
                </a>
              </div>
              <p className="mt-6 max-w-lg text-sm leading-relaxed text-ink-soft">
                {tHero("note")}
              </p>
            </div>
          </Reveal>

          <Reveal>
            <div className="relative mx-auto w-full max-w-xl lg:max-w-none lg:pb-14">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-sm">
                <Image
                  src="/images/savanna-sunset-kenya.jpg"
                  alt={tHero("imageAltLandscape")}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover"
                />
              </div>
              <div className="relative z-10 mx-auto -mt-28 w-44 sm:w-52 lg:absolute lg:-bottom-2 lg:left-10 lg:mt-0 lg:w-60 lg:rotate-[-3deg]">
                <BookMockup locale={locale} />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* About the book */}
      <section id="about-book" className="scroll-mt-20 bg-white">
        <div className="container-site py-16 lg:py-24">
          <Reveal>
            <p className="eyebrow">{tBook("eyebrow")}</p>
            <h2 className="mt-2 max-w-2xl font-serif text-3xl font-black text-primary sm:text-4xl">
              {tBook("heading")}
            </h2>
          </Reveal>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-2">
            <Reveal>
              <div className="space-y-4 text-lg leading-relaxed text-ink">
                <p>{tBook("intro1")}</p>
                <p>{tBook("intro2")}</p>
              </div>
            </Reveal>
            <Reveal>
              <figure>
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-sm sm:aspect-[5/4] lg:aspect-[4/5] xl:aspect-[5/4]">
                  <Image
                    src="/images/woman-carrying-water.jpg"
                    alt={tBook("imageAlt")}
                    fill
                    sizes="(max-width: 1024px) 100vw, 520px"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-3 text-sm leading-relaxed text-ink-soft italic">
                  {tBook("imageCaption")}
                </figcaption>
              </figure>
            </Reveal>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {cards.map((card, index) => (
              <Reveal key={card.title}>
                <article className="card-soft h-full border-t-4 border-t-accent p-6">
                  <p className="font-serif text-sm font-black text-accent-deep">
                    0{index + 1}
                  </p>
                  <h3 className="mt-2 font-serif text-xl font-bold text-primary">
                    {card.title}
                  </h3>
                  <p className="mt-3 leading-relaxed text-ink-soft">{card.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Quote banner */}
      <section className="bg-primary">
        <div className="container-site py-16 text-center lg:py-20">
          <Reveal>
            <p aria-hidden="true" className="font-serif text-6xl leading-none text-accent">
              &ldquo;
            </p>
            <blockquote className="mx-auto mt-4 max-w-3xl font-serif text-2xl leading-relaxed font-bold text-bg italic sm:text-3xl">
              {tQuote("text")}
            </blockquote>
            <p className="mt-6 text-xs font-bold tracking-[0.24em] text-accent uppercase">
              {tQuote("attribution")}
            </p>
          </Reveal>
        </div>
      </section>

      {/* About the author */}
      <section id="author" className="scroll-mt-20 bg-bg">
        <div className="container-site grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <Reveal>
            <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-3xl shadow-sm">
              <Image
                src="/images/author-portrait.jpg"
                alt={tAuthor("imageAlt")}
                fill
                sizes="(max-width: 1024px) 90vw, 440px"
                className="object-cover"
              />
            </div>
          </Reveal>
          <Reveal>
            <div>
              <p className="eyebrow">{tAuthor("eyebrow")}</p>
              <h2 className="mt-2 font-serif text-3xl font-black text-primary sm:text-4xl">
                {tAuthor("heading")}
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-ink">
                {tAuthor("bio1")}
              </p>
              <p className="mt-4 leading-relaxed text-ink-soft">
                {tAuthor("bio2")}
              </p>
              <ul className="mt-6 space-y-2">
                {roles.map((role) => (
                  <li key={role} className="flex items-start gap-3 font-semibold text-primary">
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-2.5 w-2.5 shrink-0 rounded-full bg-accent"
                    />
                    <span>{role}</span>
                  </li>
                ))}
              </ul>
              <Link href="/about" className="btn-outline mt-8">
                {tAuthor("ctaAbout")}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Order */}
      <section id="order" className="scroll-mt-20 bg-white">
        <div className="container-site py-16 lg:py-24">
          <OrderSection />
        </div>
      </section>

      {/* Inquiry */}
      <section id="inquire" className="scroll-mt-20 bg-bg-alt">
        <div className="container-site py-16 lg:py-24">
          <InquirySection locale={locale} />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 bg-white">
        <div className="container-site max-w-3xl py-16 lg:py-24">
          <Reveal>
            <p className="eyebrow">{tFaq("eyebrow")}</p>
            <h2 className="mt-2 font-serif text-3xl font-black text-primary sm:text-4xl">
              {tFaq("heading")}
            </h2>
            <p className="mt-3 text-ink-soft">{tFaq("intro")}</p>
          </Reveal>
          <div className="mt-8">
            <FaqAccordion items={faqs} />
          </div>
        </div>
      </section>

      {/* Bottom landscape strip */}
      <section className="relative h-48 overflow-hidden sm:h-64">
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
