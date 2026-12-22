"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_NAMES, routing, type Locale } from "@/i18n/routing";

export function Header() {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const params = useParams();
  const locale = (params?.locale as Locale) ?? routing.defaultLocale;
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/", label: t("home") },
    { href: "/#about-book", label: t("book") },
    { href: "/about", label: t("about") },
    { href: "/order", label: t("order") },
    { href: "/resources", label: t("resources") },
    { href: "/#faq", label: t("faq") },
    { href: "/contact", label: t("contact") },
  ];

  function changeLocale(next: Locale) {
    try {
      window.localStorage.setItem("hlh-locale", next);
    } catch {
      // storage may be unavailable, navigation still works
    }
    router.replace(pathname, { locale: next });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/95 backdrop-blur">
      <div className="container-site flex min-h-16 items-center justify-between gap-3 py-2">
        <Link
          href="/"
          className="font-serif text-lg font-black tracking-tight text-primary sm:text-xl"
          aria-label="Hold the Little Hands"
        >
          Hold the Little Hands
        </Link>

        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Primary"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-primary transition-colors hover:bg-bg-alt"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="locale-switcher">
            {tc("language")}
          </label>
          <select
            id="locale-switcher"
            value={locale}
            onChange={(e) => changeLocale(e.target.value as Locale)}
            className="min-h-11 max-w-32 cursor-pointer rounded-full border border-line bg-white px-3 text-sm font-semibold text-primary sm:max-w-none"
            aria-label={tc("language")}
          >
            {routing.locales.map((l) => (
              <option key={l} value={l} lang={l}>
                {LOCALE_NAMES[l]}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-line bg-white text-primary lg:hidden"
            aria-expanded={open}
            aria-label={open ? tc("close") : tc("menu")}
            onClick={() => setOpen((v) => !v)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {open ? (
                <>
                  <path d="M6 6l12 12" />
                  <path d="M18 6L6 18" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav
          className="border-t border-line bg-bg lg:hidden"
          aria-label={tc("menu")}
        >
          <div className="container-site flex flex-col py-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center rounded-xl px-3 font-semibold text-primary hover:bg-bg-alt"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
