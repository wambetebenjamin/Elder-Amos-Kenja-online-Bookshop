import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "sw", "rw", "fr", "es", "pt", "ar", "ha", "lg", "so"],
  defaultLocale: "en",
  localePrefix: "always",
  localeDetection: true,
});

export type Locale = (typeof routing.locales)[number];

export const RTL_LOCALES: Locale[] = ["ar"];

export function isRtlLocale(locale: string): boolean {
  return (RTL_LOCALES as string[]).includes(locale);
}

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  sw: "Kiswahili",
  rw: "Kinyarwanda",
  fr: "Français",
  es: "Español",
  pt: "Português",
  ar: "العربية",
  ha: "Hausa",
  lg: "Luganda",
  so: "Soomaali",
};

export const LOCALE_VOICE_LANG: Record<Locale, string> = {
  en: "en-KE",
  sw: "sw-KE",
  rw: "rw-RW",
  fr: "fr-FR",
  es: "es-ES",
  pt: "pt-PT",
  ar: "ar-EG",
  ha: "ha-NG",
  lg: "lg-UG",
  so: "so-SO",
};
