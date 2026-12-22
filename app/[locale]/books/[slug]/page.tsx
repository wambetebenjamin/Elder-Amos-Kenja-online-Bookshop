import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { FEATURED_BOOK_SLUG, SEED_BOOKS, getBook, getBooks } from "@/lib/books";
import { EBOOK_PRICE_KES, formatPrice, whatsappLink } from "@/lib/site";
import {
  bookSchemaForBook,
  breadcrumbSchema,
  pageMetadata,
} from "@/lib/seo";
import { BookCard } from "@/components/BookCard";
import { BookMockup } from "@/components/BookMockup";
import { EbookDownload } from "@/components/EbookDownload";
import { JsonLd } from "@/components/JsonLd";
import { OrderSection } from "@/components/OrderSection";
import { Reveal } from "@/components/Reveal";

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    SEED_BOOKS.map((book) => ({ locale, slug: book.slug })),
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const book = await getBook(slug);
  if (!book) {
    const t = await getTranslations({ locale, namespace: "meta" });
    return pageMetadata(locale, `/books/${slug}`, t("booksTitle"), t("booksDescription"));
  }
  return pageMetadata(
    locale,
    `/books/${book.slug}`,
    `${book.title} by ${book.authorName} | Amos Kenja Books`,
    book.description || book.subtitle,
    "/og/book.jpg",
  );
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

export default async function BookDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const book = await getBook(slug);
  if (!book) notFound();

  const allBooks = await getBooks();
  const otherBooks = allBooks.filter((item) => item.slug !== book.slug);

  const t = await getTranslations({ locale, namespace: "bookDetail" });
  const tb = await getTranslations({ locale, namespace: "books" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const tBook = await getTranslations({ locale, namespace: "book" });
  const tImages = await getTranslations({ locale, namespace: "images" });
  const tLaunch = await getTranslations({ locale, namespace: "launch" });

  const isFeaturedSeed = book.slug === FEATURED_BOOK_SLUG;
  const descriptionLocal = isFeaturedSeed
    ? `${tBook("intro1")} ${tBook("intro2")}`
    : book.description;
  const paragraphs = descriptionLocal
    ? descriptionLocal.split(/\n\s*\n/).filter(Boolean)
    : [descriptionLocal].filter(Boolean);

  const cards = [
    { title: tBook("c1t"), text: tBook("c1x"), Icon: SunriseIcon },
    { title: tBook("c2t"), text: tBook("c2x"), Icon: HeartIcon },
    { title: tBook("c3t"), text: tBook("c3x"), Icon: CompassIcon },
  ];

  const formats = [book.formats].filter(Boolean);
  if (formats.length === 0) {
    formats.push(tb("paperbackFormat"));
    if (book.ebookAvailable) formats.push(tb("ebookAfterPayment"));
  }

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            bookSchemaForBook(locale, book),
            breadcrumbSchema(locale, [
              { name: tn("home"), path: "" },
              { name: tn("books"), path: "/books" },
              { name: book.title, path: `/books/${book.slug}` },
            ]),
          ],
        }}
      />

      <section className="bg-white">
        <div className="container-site py-[100px]">
          <Reveal>
            <div className="section-heading">
              <p className="eyebrow">{tb("eyebrow")}</p>
              <h1>{book.title}</h1>
              <span className="section-dot" aria-hidden="true" />
              {book.subtitle && (
                <p className="text-base leading-relaxed text-primary">{book.subtitle}</p>
              )}
            </div>
          </Reveal>

          <div className="mt-14 grid items-start gap-10 lg:grid-cols-2">
            <Reveal>
              <div className="mx-auto w-full max-w-[340px]">
                {book.coverUrl ? (
                  // Sheet covers can come from several host names.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="book-shadow aspect-[5/7] w-full rounded-r-md object-cover"
                  />
                ) : (
                  <BookMockup
                    locale={locale}
                    slug={book.slug}
                    title={book.title}
                    subtitle={book.subtitle}
                    authorName={book.authorName}
                  />
                )}
              </div>
            </Reveal>

            <Reveal>
              <div>
                <p className="text-sm font-bold tracking-[0.15em] text-ink-soft uppercase">
                  {tb("byAuthor", { author: book.authorName })}
                </p>
                <p className="mt-3 inline-block border border-accent px-3 py-1 text-xs font-bold tracking-[0.15em] text-accent uppercase">
                  {book.status === "coming-soon" ? tb("comingSoon") : tb("availableNow")}
                </p>

                <div className="mt-6 space-y-4">
                  {paragraphs.map((paragraph, index) => (
                    <p key={index} className="leading-relaxed text-ink-soft">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <dl className="mt-7 space-y-3 border-t border-[#eeeeee] pt-6">
                  <div className="flex flex-wrap gap-x-3">
                    <dt className="font-bold text-primary">{t("authorLabel")}:</dt>
                    <dd className="text-ink-soft">{book.authorName}</dd>
                  </div>
                  <div className="flex flex-wrap gap-x-3">
                    <dt className="font-bold text-primary">{t("isbnLabel")}:</dt>
                    <dd className="text-ink-soft">{book.isbn}</dd>
                  </div>
                  <div className="flex flex-wrap gap-x-3">
                    <dt className="font-bold text-primary">{t("formatsHeading")}:</dt>
                    <dd className="text-ink-soft">{formats.join(", ")}</dd>
                  </div>
                </dl>

                <p className="mt-6 font-serif text-5xl font-bold text-primary lg:text-[55px]">
                  {formatPrice(book.priceKes)}
                </p>
                {book.ebookAvailable && (
                  <p className="mt-2 text-sm font-bold tracking-[0.08em] text-ink-soft uppercase">
                    {tb("softcopyPrice", {
                      price: formatPrice(EBOOK_PRICE_KES),
                    })}
                  </p>
                )}

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  {book.status !== "coming-soon" && (
                    <a href="#order" className="btn-primary">
                      {t("orderHeading")}
                    </a>
                  )}
                  <a
                    href={whatsappLink(`Hello Amos, I would like to inquire about ${book.title}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline"
                  >
                    {t("whatsappAbout")}
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {isFeaturedSeed && (
        <section className="bg-bg-alt">
          <div className="container-site py-[100px]">
            <Reveal>
              <div className="section-heading">
                <h2>{tBook("heading")}</h2>
                <span className="section-dot" aria-hidden="true" />
              </div>
            </Reveal>
            <div className="mt-[70px] grid gap-6 md:grid-cols-3">
              {cards.map((card) => (
                <Reveal key={card.title}>
                  <article className="card-template h-full px-5 py-8">
                    <span className="icon-box">
                      <card.Icon />
                    </span>
                    <h3 className="font-serif text-[22px] font-bold text-primary">{card.title}</h3>
                    <p className="mt-4 leading-relaxed text-ink-soft">{card.text}</p>
                  </article>
                </Reveal>
              ))}
            </div>
            <Reveal>
              <figure className="mx-auto mt-14 max-w-2xl">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src="/images/launch/launch-06-book-in-hand.jpg"
                    alt={tLaunch("alt6")}
                    fill
                    sizes="(max-width: 1024px) 100vw, 672px"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-3 text-center text-sm text-ink-soft italic">
                  {tLaunch("caption6")}. {tLaunch("intro")}
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </section>
      )}

      {book.status !== "coming-soon" && (
        <section id="order" className="scroll-mt-20 bg-bg-alt">
          <div className="container-site py-[100px]">
            <OrderSection
              slug={book.slug}
              title={book.title}
              priceKes={book.priceKes}
              ebookAvailable={book.ebookAvailable}
            />
          </div>
        </section>
      )}

      {book.ebookAvailable && book.status !== "coming-soon" && (
        <section id="ebook-download" className="scroll-mt-20 bg-white">
          <div className="container-site py-[100px]">
            <Reveal>
              <EbookDownload slug={book.slug} />
            </Reveal>
          </div>
        </section>
      )}

      <section className="relative h-52 overflow-hidden sm:h-72">
        <Image
          src="/images/wilderness-dirt-road.jpg"
          alt={tImages("altWildernessRoad")}
          fill
          sizes="100vw"
          className="object-cover"
        />
      </section>

      {otherBooks.length > 0 && (
        <section className="bg-bg-alt">
          <div className="container-site py-[100px]">
            <Reveal>
              <div className="section-heading">
                <h2>{t("otherBooksHeading")}</h2>
                <span className="section-dot" aria-hidden="true" />
              </div>
            </Reveal>
            <div className="mt-[70px] grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {otherBooks.map((item) => (
                <BookCard key={item.slug} book={item} locale={locale} />
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link href="/books" className="btn-outline">
                {t("backToBooks")}
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
