"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  BOOK_PRICE_KES,
  EBOOK_PRICE_KES,
  MPESA_PAYBILL,
  MPESA_TILL,
  formatPrice,
  formatPriceFor,
} from "@/lib/site";
import { isValidKePhone, isValidMpesaCode } from "@/lib/validation";
import { useRecaptcha } from "@/components/hooks/useRecaptcha";
import { RecaptchaV2 } from "@/components/RecaptchaV2";
import { Reveal } from "@/components/Reveal";

type DeliveryOption = "nairobi" | "upcountry" | "pickup";
type BookFormat = "paperback" | "ebook";
type StkStatus = "idle" | "sending" | "sent" | "error" | "notConfigured";
type ManualStatus = "idle" | "sending" | "sent" | "error";

export interface OrderSectionProps {
  slug?: string;
  title?: string;
  priceKes?: number | null;
  ebookAvailable?: boolean;
}

function CopyButton({
  value,
  copyLabel,
  copiedLabel,
  failedLabel,
}: {
  value: string;
  copyLabel: string;
  copiedLabel: string;
  failedLabel: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2500);
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={copy}
        className="btn-outline min-h-11 px-4 py-2 text-sm"
        aria-label={`${copyLabel} ${value}`}
      >
        {state === "copied" ? copiedLabel : copyLabel}
      </button>
      {state === "failed" && (
        <span role="status" className="text-xs text-[#b94a48]">
          {failedLabel}
        </span>
      )}
    </span>
  );
}

export function OrderSection({
  slug = "hold-the-little-hands",
  title = "Hold the Little Hands",
  priceKes = BOOK_PRICE_KES,
  ebookAvailable = true,
}: OrderSectionProps) {
  const t = useTranslations("order");
  const tc = useTranslations("common");
  const ti = useTranslations("inquiry");
  const { getToken } = useRecaptcha();
  const [needsV2, setNeedsV2] = useState(false);
  const [v2Token, setV2Token] = useState("");
  const resetCaptcha = () => {
    setNeedsV2(false);
    setV2Token("");
  };

  const [quantity, setQuantity] = useState(1);
  const [format, setFormat] = useState<BookFormat>("paperback");
  const [delivery, setDelivery] = useState<DeliveryOption>("nairobi");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState(false);
  const [stkStatus, setStkStatus] = useState<StkStatus>("idle");

  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState(false);
  const [manualStatus, setManualStatus] = useState<ManualStatus>("idle");

  const effectiveFormat: BookFormat = ebookAvailable ? format : "paperback";
  const showEbookHelp = ebookAvailable && effectiveFormat === "ebook";
  const effectivePrice =
    effectiveFormat === "ebook" ? EBOOK_PRICE_KES : priceKes;

  async function payWithMpesa(event: React.FormEvent) {
    event.preventDefault();
    if (!isValidKePhone(phone)) {
      setPhoneError(true);
      return;
    }
    setPhoneError(false);
    setStkStatus("sending");
    try {
      const recaptchaToken = await getToken("mpesa_stk");
      const res = await fetch("/api/mpesa/stk-push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          format: effectiveFormat,
          phone,
          quantity,
          delivery: effectiveFormat === "ebook" ? "pickup" : delivery,
          recaptchaToken,
          recaptchaV2Token: v2Token || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        code?: string;
        needsV2?: boolean;
      };
      if (data.needsV2) {
        setNeedsV2(true);
        setStkStatus("idle");
        return;
      }
      if (res.ok && data.ok) {
        setStkStatus("sent");
        resetCaptcha();
      } else if (
        data.code === "MPESA_NOT_CONFIGURED" ||
        data.code === "PRICE_NOT_CONFIGURED"
      ) {
        setStkStatus("notConfigured");
      } else {
        setStkStatus("error");
      }
    } catch {
      setStkStatus("error");
    }
  }

  async function submitManualCode(event: React.FormEvent) {
    event.preventDefault();
    if (!isValidMpesaCode(code)) {
      setCodeError(true);
      return;
    }
    setCodeError(false);
    setManualStatus("sending");
    try {
      const recaptchaToken = await getToken("manual_order");
      const res = await fetch("/api/orders/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          format: effectiveFormat,
          code: code.trim().toUpperCase(),
          quantity,
          delivery: effectiveFormat === "ebook" ? "pickup" : delivery,
          recaptchaToken,
          recaptchaV2Token: v2Token || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        needsV2?: boolean;
      };
      if (data.needsV2) {
        setNeedsV2(true);
        setManualStatus("idle");
        return;
      }
      if (res.ok && data.ok) {
        setManualStatus("sent");
        resetCaptcha();
      } else {
        setManualStatus("error");
      }
    } catch {
      setManualStatus("error");
    }
  }

  const deliveryLabels: Record<DeliveryOption, string> = {
    nairobi: t("deliveryNairobi"),
    upcountry: t("deliveryUpcountry"),
    pickup: t("deliveryPickup"),
  };

  return (
    <Reveal>
      <div className="overflow-hidden border border-line bg-white shadow-sm">
        <div className="border-b border-[#eeeeee] px-5 py-10 text-center sm:px-8">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-primary sm:text-[2rem]">
            {t("heading")}
          </h2>
          <span className="section-dot" aria-hidden="true" />
          <p className="mx-auto max-w-2xl leading-relaxed text-ink-soft">
            {title}. {t("subtitle")}
          </p>
          <div className="mt-5">
            <p className="text-sm font-bold tracking-[0.15em] text-ink-soft uppercase">
              {t("priceLabel")}
            </p>
            <p className="font-serif text-5xl font-bold text-primary lg:text-[55px]">
              {formatPrice(effectivePrice)}
            </p>
            <p className="mt-1 font-bold text-accent">
              {t("totalLabel")}: {formatPriceFor(effectivePrice, quantity)}
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-5">
          <form onSubmit={payWithMpesa} className="px-5 py-6 sm:px-8 lg:col-span-3" noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <span className="field-label" id="quantity-label">
                  {t("quantity")}
                </span>
                <div className="flex items-center gap-2" role="group" aria-labelledby="quantity-label">
                  <button
                    type="button"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-xl font-bold text-primary disabled:opacity-40"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || stkStatus === "sending"}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <output aria-live="polite" className="min-w-10 text-center text-lg font-bold text-primary">
                    {quantity}
                  </output>
                  <button
                    type="button"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-xl font-bold text-primary disabled:opacity-40"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    disabled={quantity >= 10 || stkStatus === "sending"}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <span className="field-label" id="format-label">
                  {t("formatLabel")}
                </span>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="format-label">
                  <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-primary">
                    <input
                      type="radio"
                      name="book-format"
                      checked={effectiveFormat === "paperback"}
                      onChange={() => setFormat("paperback")}
                      className="h-4 w-4 accent-[#ff871c]"
                    />
                    {t("formatPaperback")}
                  </label>
                  {ebookAvailable && (
                    <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-primary">
                      <input
                        type="radio"
                        name="book-format"
                        checked={effectiveFormat === "ebook"}
                        onChange={() => setFormat("ebook")}
                        className="h-4 w-4 accent-[#ff871c]"
                      />
                      {t("formatEbook")}
                    </label>
                  )}
                </div>
              </div>
            </div>

            {effectiveFormat === "paperback" ? (
              <div className="mt-5 max-w-md">
                <label className="field-label" htmlFor="delivery-select">
                  {t("delivery")}
                </label>
                <select
                  id="delivery-select"
                  className="field-input"
                  value={delivery}
                  onChange={(e) => setDelivery(e.target.value as DeliveryOption)}
                >
                  {(Object.keys(deliveryLabels) as DeliveryOption[]).map((key) => (
                    <option key={key} value={key}>
                      {deliveryLabels[key]}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="mt-5 max-w-xl bg-bg-alt px-4 py-3 text-sm leading-relaxed font-semibold text-primary">
                {t("ebookNote")}
              </p>
            )}

            <div className="mt-5 max-w-md">
              <label className="field-label" htmlFor="mpesa-phone">
                {t("phoneLabel")}
              </label>
              <input
                id="mpesa-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="07XX XXX XXX"
                className="field-input"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setPhoneError(false);
                }}
                aria-describedby="mpesa-phone-help"
                aria-invalid={phoneError}
              />
              <p id="mpesa-phone-help" className="mt-1.5 text-sm text-ink-soft">
                {t("phoneHelp")}
              </p>
              {phoneError && (
                <p role="alert" className="mt-1.5 text-sm font-semibold text-[#b94a48]">
                  {t("phoneError")}
                </p>
              )}
            </div>

            {stkStatus === "sending" && (
              <p role="status" className="mt-5 flex max-w-xl items-center gap-3 bg-bg-alt px-4 py-3 font-semibold text-primary">
                <span className="spinner" aria-hidden="true" />
                {t("sending")}
              </p>
            )}
            {stkStatus === "sent" && (
              <p role="status" className="mt-5 max-w-xl border border-[#d6e9c6] bg-[#dff0d8] px-4 py-3 font-semibold text-[#468847]">
                {t("sent")}. {t("sentHelp")}{" "}
                {showEbookHelp && (
                  <Link href={`/books/${slug}#ebook-download`} className="underline underline-offset-4">
                    {t("downloadHint")}
                  </Link>
                )}
              </p>
            )}
            {stkStatus === "notConfigured" && (
              <p role="alert" className="mt-5 max-w-xl border border-accent bg-white px-4 py-3 font-semibold text-primary">
                {t("notConfigured")}
              </p>
            )}
            {stkStatus === "error" && (
              <p role="alert" className="mt-5 max-w-xl border border-[#ebccd1] bg-[#f2dede] px-4 py-3 font-semibold text-[#b94a48]">
                {t("genericError")}
              </p>
            )}

            <button type="submit" className="btn-mpesa mt-6 max-w-md" disabled={stkStatus === "sending"}>
              {stkStatus === "sending" ? t("sending") : t("payButton")}
            </button>

            {needsV2 && (
              <div className="mt-4 max-w-md border border-line bg-white p-4">
                <p role="alert" className="mb-3 text-sm font-semibold text-[#b94a48]">
                  {ti("recaptchaFailed")}
                </p>
                <RecaptchaV2 onToken={setV2Token} />
              </div>
            )}
          </form>

          <div className="border-t border-line bg-bg-alt px-5 py-6 sm:px-8 lg:col-span-2 lg:border-t-0 lg:border-l">
            <h3 className="font-serif text-xl font-bold text-primary">{t("manualTitle")}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t("manualText")}</p>

            <div className="mt-4 space-y-3">
              <div className="border border-line bg-white p-4">
                <p className="text-sm font-semibold text-ink-soft">{t("paybillLabel")}</p>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xl font-bold tracking-wide text-primary">{MPESA_PAYBILL}</span>
                  <CopyButton
                    value={MPESA_PAYBILL}
                    copyLabel={t("copy")}
                    copiedLabel={t("copied")}
                    failedLabel={t("copyFailed")}
                  />
                </div>
              </div>
              <div className="border border-line bg-white p-4">
                <p className="text-sm font-semibold text-ink-soft">{t("tillLabel")}</p>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xl font-bold tracking-wide text-primary">{MPESA_TILL}</span>
                  <CopyButton
                    value={MPESA_TILL}
                    copyLabel={t("copy")}
                    copiedLabel={t("copied")}
                    failedLabel={t("copyFailed")}
                  />
                </div>
              </div>
              <p className="text-sm font-bold text-primary">
                {t("amountDue")}: {formatPriceFor(effectivePrice, quantity)}
              </p>
            </div>

            <form onSubmit={submitManualCode} className="mt-5" noValidate>
              <label className="field-label" htmlFor="mpesa-code">
                {t("codeLabel")}
              </label>
              <input
                id="mpesa-code"
                type="text"
                inputMode="text"
                autoComplete="off"
                placeholder="QK12ABCD34"
                className="field-input uppercase"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setCodeError(false);
                }}
                aria-describedby="mpesa-code-help"
                aria-invalid={codeError}
              />
              <p id="mpesa-code-help" className="mt-1.5 text-sm text-ink-soft">
                {t("codeHelp")}
              </p>
              {codeError && (
                <p role="alert" className="mt-1.5 text-sm font-semibold text-[#b94a48]">
                  {t("codeError")}
                </p>
              )}
              {manualStatus === "sent" && (
                <p role="status" className="mt-3 border border-[#d6e9c6] bg-[#dff0d8] px-4 py-3 font-semibold text-[#468847]">
                  {t("codeSuccess")}{" "}
                  {showEbookHelp && (
                    <Link href={`/books/${slug}#ebook-download`} className="underline underline-offset-4">
                      {t("downloadHint")}
                    </Link>
                  )}
                </p>
              )}
              {manualStatus === "error" && (
                <p role="alert" className="mt-3 border border-[#ebccd1] bg-[#f2dede] px-4 py-3 font-semibold text-[#b94a48]">
                  {t("genericError")}
                </p>
              )}
              <button type="submit" className="btn-send mt-4 w-full sm:w-auto" disabled={manualStatus === "sending"}>
                {manualStatus === "sending" ? `${tc("sending")}...` : t("submitCode")}
              </button>
            </form>
          </div>
        </div>

        <p className="border-t border-line px-5 py-4 text-sm text-ink-soft sm:px-8">{t("disclaimer")}</p>
      </div>
    </Reveal>
  );
}
