import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Book } from "@/lib/books";
import { EBOOK_PRICE_KES, formatPrice } from "@/lib/site";
import { BookMockup } from "@/components/BookMockup";
import { Reveal } from "@/components/Reveal";

interface BookCardProps {
  book: Book;
  locale: string;
}

export async function BookCard({ book, locale }: BookCardProps) {
  const t = await getTranslations({ locale, namespace: "books" });

  return (
    <Reveal>
      <article className="flex h-full flex-col bg-white text-center text-[#555555] shadow-sm transition-transform duration-500 hover:-translate-y-1 motion-reduce:transform-none motion-reduce:transition-none">
        <div className="border-b border-[#eeeeee] px-5 pt-7 pb-4">
          <h3 className="font-serif text-[22px] leading-snug font-bold text-primary">
            {book.title}
          </h3>
          <p className="mt-1 text-sm font-semibold text-ink-soft">
            {t("byAuthor", { author: book.authorName })}
          </p>
          {book.featured && (
            <p className="mt-3 inline-block bg-accent px-3 py-1 text-xs font-bold tracking-[0.15em] text-white uppercase">
              {t("featured")}
            </p>
          )}
          <p className="mt-4 font-serif text-4xl leading-none font-bold text-primary lg:text-[55px]">
            {formatPrice(book.priceKes)}
          </p>
          {book.ebookAvailable && (
            <p className="mt-2 text-sm font-bold tracking-[0.08em] text-ink-soft uppercase">
              {t("softcopyPrice", { price: formatPrice(EBOOK_PRICE_KES) })}
            </p>
          )}
        </div>

        <div className="flex flex-1 flex-col px-5 py-5">
          <div className="mx-auto w-full max-w-[170px]">
            {book.coverUrl ? (
              // Sheet covers come from Google Drive or other host names.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={book.coverUrl}
                alt={book.title}
                loading="lazy"
                className="aspect-[5/7] w-full border border-line object-cover"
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

          {book.subtitle && (
            <p className="mt-5 leading-relaxed text-ink-soft italic">{book.subtitle}</p>
          )}

          <ul className="mx-auto mt-4 w-full max-w-xs space-y-2 text-[15px] leading-relaxed">
            <li>
              {book.status === "coming-soon" ? t("comingSoon") : t("availableNow")}
            </li>
            <li>{t("paperbackFormat")}</li>
            {book.ebookAvailable && <li>{t("ebookAfterPayment")}</li>}
            <li>ISBN: {book.isbn}</li>
          </ul>

          <div className="mt-auto flex flex-col items-center gap-3 pt-7">
            {book.status !== "coming-soon" ? (
              <Link href={`/books/${book.slug}#order`} className="btn-primary min-w-44">
                {t("orderBook")}
              </Link>
            ) : (
              <Link href={`/books/${book.slug}`} className="btn-send min-w-44">
                {t("viewBook")}
              </Link>
            )}
            <Link href={`/books/${book.slug}`} className="btn-outline min-w-44">
              {t("viewBook")}
            </Link>
          </div>
        </div>
      </article>
    </Reveal>
  );
}
