import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/Reveal";

interface LaunchGalleryProps {
  locale: string;
}

const LAUNCH_IMAGES = [
  "/images/launch/launch-01-prayer.jpg",
  "/images/launch/launch-02-table.jpg",
  "/images/launch/launch-03-handover.jpg",
  "/images/launch/launch-04-presentation.jpg",
  "/images/launch/launch-05-guests.jpg",
  "/images/launch/launch-06-book-in-hand.jpg",
] as const;

export async function LaunchGallery({ locale }: LaunchGalleryProps) {
  const t = await getTranslations({ locale, namespace: "launch" });

  return (
    <div className="container-site py-[100px]">
      <Reveal>
        <div className="section-heading">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h2>{t("heading")}</h2>
          <span className="section-dot" aria-hidden="true" />
          <p className="leading-relaxed text-ink-soft">{t("intro")}</p>
        </div>
      </Reveal>

      <div className="mt-[70px] grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {LAUNCH_IMAGES.map((src, index) => {
          const n = index + 1;
          return (
            <Reveal key={src}>
              <figure className="h-full border border-line bg-white p-3 pb-4">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={src}
                    alt={t(`alt${n}`)}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
                    className="object-cover"
                  />
                </div>
                <figcaption className="px-2 pt-3 text-center text-sm leading-relaxed text-ink-soft">
                  {t(`caption${n}`)}
                </figcaption>
              </figure>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
