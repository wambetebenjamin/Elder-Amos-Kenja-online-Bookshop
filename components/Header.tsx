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

  const linkClass =
    "relative inline-flex min-h-11 items-center px-1 pb-1 text-[15px] text-white/90 transition-colors after:absolute after:bottom-0.5 after:left-0 after:h-[2px] after:w-0 after:bg-white after:transition-all after:duration-500 hover:text-white hover:after:w-full";

  return (
    <header className="sticky top-0 z-40 bg-primary shadow-md">
      <div className="container-site flex min-h-16 items-center justify-between gap-3 py-2 lg:min-h-[72px]">
        <Link
          href="/"
          className="font-serif text-xl font-bold tracking-tight text-white lg:text-2xl"
          aria-label="Hold the Little Hands"
        >
          Hold the Little Hands
        </Link>

        <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass}>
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
            className="min-h-11 max-w-32 cursor-pointer rounded-full border border-white/50 bg-primary px-3 text-sm font-semibold text-white sm:max-w-none"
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
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/50 text-white lg:hidden"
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
          className="border-t border-white/15 bg-primary lg:hidden"
          aria-label={tc("menu")}
        >
          <div className="container-site flex flex-col py-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center px-2 font-semibold text-white hover:text-accent"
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
