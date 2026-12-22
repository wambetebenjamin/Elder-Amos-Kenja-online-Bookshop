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
      className={`book-shadow relative aspect-[5/7] w-full overflow-hidden rounded-r-md bg-primary ${className}`}
      role="img"
      aria-label="Hold the Little Hands, Amos Kenja"
    >
      <div className="absolute inset-y-0 left-0 w-2.5 bg-black/30" aria-hidden="true" />
      <div className="relative h-[46%] w-full">
        <Image
          src="/images/father-daughter-sunset.jpg"
          alt={t("imageAltCoverArt")}
          fill
          sizes="(max-width: 640px) 240px, 300px"
          className="object-cover"
        />
      </div>
      <div className="flex h-[54%] flex-col px-6 pt-5 pb-6 pl-8">
        <p className="text-[11px] font-bold tracking-[0.28em] text-accent uppercase">
          Amos Kenja
        </p>
        <p className="mt-2 font-serif text-[1.65rem] leading-tight font-bold text-white">
          Hold the Little Hands
        </p>
        <span className="mt-3 block h-[3px] w-[100px] bg-accent" aria-hidden="true" />
        <p className="mt-3 text-xs leading-relaxed text-white/85">
          {tm("tagline")}
        </p>
        <p className="mt-auto text-[11px] font-bold tracking-[0.2em] text-white/70 uppercase">
          Amos Kenja
        </p>
      </div>
    </div>
  );
}
