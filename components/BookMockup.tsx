import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { FEATURED_BOOK_SLUG } from "@/lib/books";
import { AUTHOR_NAME } from "@/lib/site";

interface BookMockupProps {
  locale: string;
  className?: string;
  slug?: string;
  title?: string;
  subtitle?: string;
  authorName?: string;
}

export async function BookMockup({
  locale,
  className = "",
  slug = FEATURED_BOOK_SLUG,
  title = "Hold the Little Hands",
  subtitle,
  authorName = AUTHOR_NAME,
}: BookMockupProps) {
  const t = await getTranslations({ locale, namespace: "hero" });
  const tm = await getTranslations({ locale, namespace: "meta" });

  if (slug === FEATURED_BOOK_SLUG) {
    return (
      <div
        className={`book-shadow relative aspect-[738/1109] w-full overflow-hidden bg-black ${className}`}
        role="img"
        aria-label={`${title}, ${authorName}`}
      >
        <Image
          src="/images/book-cover.jpg"
          alt={t("imageAltCoverArt")}
          fill
          sizes="(max-width: 640px) 240px, 340px"
          className="object-cover"
        />
      </div>
    );
  }

  const displaySubtitle = subtitle || tm("tagline");

  return (
    <div
      className={`book-shadow relative aspect-[5/7] w-full overflow-hidden bg-primary ${className}`}
      role="img"
      aria-label={`${title}, ${authorName}`}
    >
      <div className="absolute inset-y-0 left-0 w-2.5 bg-black/40" aria-hidden="true" />
      <div className="flex h-[46%] items-center justify-center bg-[#f8f8f8] px-6">
        <span className="section-dot" aria-hidden="true" />
      </div>
      <div className="flex h-[54%] flex-col px-6 pt-5 pb-6 pl-8">
        <p className="text-[11px] font-bold tracking-[0.28em] text-accent uppercase">
          {authorName}
        </p>
        <p className="mt-2 font-serif text-[1.65rem] leading-tight font-bold text-white">
          {title}
        </p>
        <span className="mt-3 block h-[3px] w-[100px] bg-accent" aria-hidden="true" />
        <p className="mt-3 text-xs leading-relaxed text-white/85">{displaySubtitle}</p>
        <p className="mt-auto text-[11px] font-bold tracking-[0.2em] text-white/70 uppercase">
          {authorName}
        </p>
      </div>
    </div>
  );
}
