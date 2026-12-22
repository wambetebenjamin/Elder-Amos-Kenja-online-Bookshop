import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "common" });
  const tm = await getTranslations({ locale, namespace: "meta" });

  return (
    <section className="container-site py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 font-serif text-4xl font-black text-primary">
        {t("backHome")}
      </h1>
      <p className="mx-auto mt-4 max-w-md text-ink-soft">{tm("tagline")}</p>
      <Link href="/" className="btn-primary mt-8">
        {t("backHome")}
      </Link>
    </section>
  );
}
