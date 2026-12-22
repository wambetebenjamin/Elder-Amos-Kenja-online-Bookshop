"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";

const COOKIE_KEY = "hold-little-hands-cookie-consent";

export function CookieBanner() {
  const t = useTranslations("cookie");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!Cookies.get(COOKIE_KEY)) {
      const id = window.setTimeout(() => setVisible(true), 600);
      return () => window.clearTimeout(id);
    }
  }, []);

  function choose(value: string) {
    Cookies.set(COOKIE_KEY, value, { expires: 365, sameSite: "lax" });
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label={t("title")}
      className="fixed inset-x-4 bottom-24 z-[9997] mx-auto w-auto max-w-md sm:inset-x-auto sm:right-4 sm:bottom-24 sm:left-auto"
    >
      <div className="card-soft p-5">
        <p className="font-serif text-lg font-bold text-primary">{t("title")}</p>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t("text")}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="btn-primary min-h-11 px-5 py-2 text-sm"
          >
            {t("accept")}
          </button>
          <button
            type="button"
            onClick={() => choose("declined")}
            className="btn-outline min-h-11 px-5 py-2 text-sm"
          >
            {t("decline")}
          </button>
        </div>
      </div>
    </div>
  );
}
