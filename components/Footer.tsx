import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  AUTHOR_NAME,
  BOOK_ISBN,
  CONTACT_EMAIL,
  whatsappLink,
} from "@/lib/site";

interface FooterProps {
  locale: string;
}

const circleClass =
  "inline-flex h-9 w-9 items-center justify-center rounded-full border border-accent text-accent-deep transition-colors duration-500 hover:bg-accent hover:text-white";

export async function Footer({ locale }: FooterProps) {
  const t = await getTranslations({ locale, namespace: "nav" });
  const tf = await getTranslations({ locale, namespace: "footer" });
  const tm = await getTranslations({ locale, namespace: "meta" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const year = new Date().getFullYear();

  const shortTitle = (title: string) => title.split("|")[0]?.trim() ?? title;

  const links = [
    { href: "/", label: t("home") },
    { href: "/about", label: t("about") },
    { href: "/order", label: t("order") },
    { href: "/contact", label: t("inquire") },
    { href: "/privacy", label: shortTitle(tm("privacyTitle")) },
    { href: "/terms", label: shortTitle(tm("termsTitle")) },
  ];

  return (
    <footer className="border-t border-line bg-white">
      <div className="container-site py-10 text-center">
        <p className="font-serif text-2xl font-bold text-primary">
          Hold the Little Hands
        </p>
        <p className="mx-auto mt-3 max-w-xl leading-relaxed text-ink-soft">
          {tf("closing")}
        </p>

        <div className="mt-6 flex items-center justify-center gap-2">
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className={circleClass}
            aria-label={tc("whatsappAria")}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.2 1.2-1.7 1.2-.4.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.1.5.2.6.4 0 .1 0 .7-.2 1.1Z" />
            </svg>
          </a>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className={circleClass}
            aria-label={CONTACT_EMAIL}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </a>
        </div>

        <nav aria-label="Footer" className="mt-6">
          <ul className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center px-2 font-semibold text-primary transition-colors hover:text-accent-deep"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <p className="mt-2">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="inline-flex min-h-11 items-center font-semibold break-all text-primary underline decoration-accent decoration-2 underline-offset-4"
          >
            {CONTACT_EMAIL}
          </a>
        </p>

        <p className="mt-5 text-sm text-ink-soft">
          © {year} {AUTHOR_NAME}. {tf("rights")}
        </p>
        <p className="mt-1 text-sm text-ink-soft">
          {tf("isbn").replace("pending", BOOK_ISBN)} · {tf("madeIn")}
        </p>
      </div>
    </footer>
  );
}
