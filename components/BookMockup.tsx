import Image from "next/image";
import { getTranslations } from "next-intl/server";

interface BookMockupProps {
  locale: string;
  className?: string;
}

export async function BookMockup({ locale, className = "" }: BookMockupProps) {
  const t = await getTranslations({ locale, namespace: "hero" });
  const tm = await getTranslations({ locale, namespace: "meta" });

  return (
    <div
      className={`book-shadow relative aspect-[5/7] w-full overflow-hidden rounded-l-sm rounded-r-lg bg-primary ${className}`}
      role="img"
      aria-label={`Hold the Little Hands, Amos Kenja`}
    >
      <div className="absolute inset-y-0 left-0 w-2.5 bg-black/30" aria-hidden="true" />
      <div className="relative h-[46%] w-full">
        <Image
          src="/images/father-daughter-sunset.jpg"
          alt={t("imageAltCoverArt")}
          fill
          sizes="(max-width: 640px) 176px, 240px"
          className="object-cover"
          priority={false}
        />
      </div>
      <div className="flex h-[54%] flex-col px-6 pt-5 pb-6 pl-8">
        <p className="text-[10px] font-bold tracking-[0.28em] text-accent uppercase">
          Amos Kenja
        </p>
        <p className="mt-2 font-serif text-2xl leading-tight font-black text-bg sm:text-[1.7rem]">
          Hold the Little Hands
        </p>
        <div className="mt-3 h-1 w-12 rounded-full bg-accent" aria-hidden="true" />
        <p className="mt-3 text-xs leading-relaxed text-bg/85 italic">
          {tm("tagline")}
        </p>
        <p className="mt-auto text-[11px] font-bold tracking-[0.2em] text-bg/70 uppercase">
          Amos Kenja
        </p>
      </div>
    </div>
  );
}
