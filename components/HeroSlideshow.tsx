"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

interface HeroSlide {
  src: string;
  alt: string;
  className: string;
}

export function HeroSlideshow() {
  const tAuthor = useTranslations("author");
  const tLaunch = useTranslations("launch");
  const tImages = useTranslations("images");
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  const slides: HeroSlide[] = [
    {
      src: "/images/hero-poster.jpg",
      alt: tAuthor("heroPosterAlt"),
      className: "object-cover object-center",
    },
    {
      src: "/images/author-portrait.jpg",
      alt: tAuthor("imageAlt"),
      className: "object-cover object-top",
    },
    {
      src: "/images/launch/launch-01-prayer.jpg",
      alt: tLaunch("alt1"),
      className: "object-cover object-[35%_50%]",
    },
    {
      src: "/images/launch/launch-06-book-in-hand.jpg",
      alt: tLaunch("alt6"),
      className: "object-cover object-[40%_50%]",
    },
    {
      src: "/images/book-cover.jpg",
      alt: tImages("altCoverArt"),
      className: "object-contain bg-black",
    },
  ];

  useEffect(() => {
    if (paused || reducedMotion) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(id);
    // Slide count is fixed by the array above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, reducedMotion]);

  return (
    <figure
      className="book-shadow relative aspect-[780/765] w-full overflow-hidden bg-[#ececec]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((slide, slideIndex) => {
        const active = slideIndex === index;
        return (
          <div
            key={slide.src}
            aria-hidden={!active}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              active ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <Image
              src={slide.src}
              alt={active ? slide.alt : ""}
              fill
              priority={slideIndex === 0}
              sizes="(max-width: 640px) 340px, 440px"
              className={slide.className}
            />
          </div>
        );
      })}

      <div className="absolute inset-x-0 bottom-2 flex items-center justify-center gap-1">
        {slides.map((slide, slideIndex) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => setIndex(slideIndex)}
            aria-label={`${tAuthor("heroSlidesLabel")} ${slideIndex + 1}: ${slide.alt}`}
            aria-current={slideIndex === index}
            className="inline-flex min-h-11 min-w-11 items-center justify-center"
          >
            <span
              aria-hidden="true"
              className={`block h-2.5 w-2.5 rounded-full transition-colors ${
                slideIndex === index ? "bg-accent ring-1 ring-black/25" : "bg-white/85 ring-1 ring-black/35"
              }`}
            />
          </button>
        ))}
      </div>
    </figure>
  );
}
