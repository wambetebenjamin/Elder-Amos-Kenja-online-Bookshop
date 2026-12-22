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

export async function Footer({ locale }: FooterProps) {
  const t = await getTranslations({ locale, namespace: "nav" });
  const tf = await getTranslations({ locale, namespace: "footer" });
  const tm = await getTranslations({ locale, namespace: "meta" });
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
    <footer className="bg-primary text-bg">
      <div className="container-site py-14">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="font-serif text-2xl font-black">
              Hold the Little Hands
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-bg/85">
              {tf("closing")}
            </p>
          </div>

          <nav aria-label="Footer">
            <p className="text-xs font-bold tracking-[0.22em] uppercase text-accent">
              {t("home")}
            </p>
            <ul className="mt-4 space-y-1">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 items-center font-semibold text-bg hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-xs font-bold tracking-[0.22em] uppercase text-accent">
              {t("contact")}
            </p>
            <ul className="mt-4 space-y-1 text-sm">
              <li>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="inline-flex min-h-11 items-center font-semibold break-all text-bg hover:text-accent"
                >
                  {CONTACT_EMAIL}
                </a>
              </li>
              <li>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center font-semibold text-bg hover:text-accent"
                >
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-bg/20 pt-6 text-sm text-bg/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {AUTHOR_NAME}. {tf("rights")}
          </p>
          <p>
            {tf("isbn").replace("pending", BOOK_ISBN)} · {tf("madeIn")}
          </p>
        </div>
      </div>
    </footer>
  );
}
