import { getLocale, getTranslations } from "next-intl/server";

export default async function Loading() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "common" });

  return (
    <div
      className="container-site flex min-h-[50vh] flex-col items-center justify-center gap-4 py-20"
      role="status"
      aria-label={t("loading")}
    >
      <div className="spinner" aria-hidden="true" />
      <p className="font-semibold text-primary">{t("loading")}</p>
    </div>
  );
}
