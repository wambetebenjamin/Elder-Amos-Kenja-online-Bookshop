import { routing } from "@/i18n/routing";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://hold-the-little-hands.vercel.app";

export const SITE_NAME = "Amos Kenja Books";
export const AUTHOR_NAME = "Amos Kenja";

export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "254722381436";

export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@holdthelittlehands.co.ke";

export const DEFAULT_WHATSAPP_MESSAGE =
  "Hello Amos, I would like to inquire about Hold the Little Hands";

const rawPrice = process.env.NEXT_PUBLIC_BOOK_PRICE_KES ?? "500";
const parsedPrice = Number.parseInt(rawPrice, 10);
export const BOOK_PRICE_KES: number | null =
  rawPrice.trim() !== "" && Number.isFinite(parsedPrice) && parsedPrice > 0
    ? parsedPrice
    : null;

export const MPESA_PAYBILL = process.env.NEXT_PUBLIC_MPESA_PAYBILL ?? "XXXXXXX";
export const MPESA_TILL = process.env.NEXT_PUBLIC_MPESA_TILL ?? "XXXXXXX";
export const BOOK_ISBN = process.env.NEXT_PUBLIC_BOOK_ISBN ?? "pending";

export function whatsappLink(message: string = DEFAULT_WHATSAPP_MESSAGE): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function absoluteUrl(locale: string, path = ""): string {
  const cleanPath = path === "" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}/${locale}${cleanPath}`;
}

export function formatPrice(price: number | null): string {
  if (price === null) return "KES XXX";
  return `KES ${price.toLocaleString("en-KE")}`;
}

export function formatTotal(quantity: number): string {
  return formatPriceFor(BOOK_PRICE_KES, quantity);
}

export function formatPriceFor(price: number | null, quantity: number): string {
  if (price === null) return "KES XXX";
  return formatPrice(price * quantity);
}

export const PAGE_PATHS = [
  "",
  "/books",
  "/about",
  "/order",
  "/resources",
  "/contact",
  "/privacy",
  "/terms",
] as const;

export type PagePath = (typeof PAGE_PATHS)[number];

export const RECAPTCHA_SITE_KEY =
  process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? "";

export const RECAPTCHA_V2_SITE_KEY =
  process.env.NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY ?? "";

export const SUPPORTED_LOCALES = routing.locales;
