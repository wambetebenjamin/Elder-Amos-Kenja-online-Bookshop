"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  BOOK_PRICE_KES,
  MPESA_PAYBILL,
  MPESA_TILL,
  formatPrice,
  formatTotal,
} from "@/lib/site";
import { isValidKePhone, isValidMpesaCode } from "@/lib/validation";
import { useRecaptcha } from "@/components/hooks/useRecaptcha";
import { RecaptchaV2 } from "@/components/RecaptchaV2";
import { Reveal } from "@/components/Reveal";

type DeliveryOption = "nairobi" | "upcountry" | "pickup";
type StkStatus = "idle" | "sending" | "sent" | "error" | "notConfigured";
type ManualStatus = "idle" | "sending" | "sent" | "error";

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
        <span role="status" className="text-xs text-red-800">
          {failedLabel}
        </span>
      )}
    </span>
  );
}

export function OrderSection() {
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
  const [delivery, setDelivery] = useState<DeliveryOption>("nairobi");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState(false);
  const [stkStatus, setStkStatus] = useState<StkStatus>("idle");

  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState(false);
  const [manualStatus, setManualStatus] = useState<ManualStatus>("idle");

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
          phone,
          quantity,
          delivery,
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
          code: code.trim().toUpperCase(),
          quantity,
          delivery,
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
      <div className="card-soft overflow-hidden">
        <div className="border-b border-line px-5 py-10 text-center sm:px-8">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-primary sm:text-[2rem]">
            {t("heading")}
          </h2>
          <span className="section-dot" aria-hidden="true" />
          <p className="mx-auto max-w-2xl leading-relaxed text-ink-soft">
            {t("subtitle")}
          </p>
          <div className="mt-5">
            <p className="text-sm font-bold tracking-[0.15em] text-ink-soft uppercase">
              {t("priceLabel")}
            </p>
            <p className="font-serif text-5xl font-bold text-primary">
              {formatPrice(BOOK_PRICE_KES)}
            </p>
            <p className="mt-1 font-bold text-accent-deep">
              {t("totalLabel")}: {formatTotal(quantity)}
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-5">
          <form
            onSubmit={payWithMpesa}
            className="px-5 py-6 sm:px-8 lg:col-span-3"
            noValidate
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <span className="field-label" id="quantity-label">
                  {t("quantity")}
                </span>
                <div
                  className="flex items-center gap-2"
                  role="group"
                  aria-labelledby="quantity-label"
                >
                  <button
                    type="button"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-xl font-bold text-primary disabled:opacity-40"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || stkStatus === "sending"}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <output
                    aria-live="polite"
                    className="min-w-10 text-center text-lg font-bold text-primary"
                  >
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
                <label className="field-label" htmlFor="delivery-select">
                  {t("delivery")}
                </label>
                <select
                  id="delivery-select"
                  className="field-input"
                  value={delivery}
                  onChange={(e) =>
                    setDelivery(e.target.value as DeliveryOption)
                  }
                >
                  {(Object.keys(deliveryLabels) as DeliveryOption[]).map(
                    (key) => (
                      <option key={key} value={key}>
                        {deliveryLabels[key]}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>

            <div className="mt-5">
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
                <p role="alert" className="mt-1.5 text-sm font-semibold text-red-800">
                  {t("phoneError")}
                </p>
              )}
            </div>

            {stkStatus === "sending" && (
              <p
                role="status"
                className="mt-5 flex items-center gap-3 rounded-2xl bg-bg-alt px-4 py-3 font-semibold text-primary"
              >
                <span className="spinner" aria-hidden="true" />
                {t("sending")}
              </p>
            )}
            {stkStatus === "sent" && (
              <p
                role="status"
                className="mt-5 rounded-2xl bg-bg-alt px-4 py-3 font-semibold text-primary"
              >
                {t("sent")}. {t("sentHelp")}
              </p>
            )}
            {stkStatus === "notConfigured" && (
              <p
                role="alert"
                className="mt-5 rounded-2xl border border-accent bg-white px-4 py-3 font-semibold text-primary"
              >
                {t("notConfigured")}
              </p>
            )}
            {stkStatus === "error" && (
              <p role="alert" className="mt-5 rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-900">
                {t("genericError")}
              </p>
            )}

            <button
              type="submit"
              className="btn-mpesa mt-6"
              disabled={stkStatus === "sending"}
            >
              {stkStatus === "sending" ? t("sending") : t("payButton")}
            </button>

            {needsV2 && (
              <div className="mt-4 rounded-2xl border border-line bg-white p-4">
                <p role="alert" className="mb-3 text-sm font-semibold text-red-800">
                  {ti("recaptchaFailed")}
                </p>
                <RecaptchaV2 onToken={setV2Token} />
              </div>
            )}
          </form>

          <div className="border-t border-line bg-bg-alt px-5 py-6 sm:px-8 lg:col-span-2 lg:border-t-0 lg:border-l">
            <h3 className="font-serif text-xl font-bold text-primary">
              {t("manualTitle")}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {t("manualText")}
            </p>

            <div className="mt-4 space-y-3">
              <div className="rounded-2xl border border-line bg-white p-4">
                <p className="text-sm font-semibold text-ink-soft">
                  {t("paybillLabel")}
                </p>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xl font-bold tracking-wide text-primary">
                    {MPESA_PAYBILL}
                  </span>
                  <CopyButton
                    value={MPESA_PAYBILL}
                    copyLabel={t("copy")}
                    copiedLabel={t("copied")}
                    failedLabel={t("copyFailed")}
                  />
                </div>
              </div>
              <div className="rounded-2xl border border-line bg-white p-4">
                <p className="text-sm font-semibold text-ink-soft">
                  {t("tillLabel")}
                </p>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xl font-bold tracking-wide text-primary">
                    {MPESA_TILL}
                  </span>
                  <CopyButton
                    value={MPESA_TILL}
                    copyLabel={t("copy")}
                    copiedLabel={t("copied")}
                    failedLabel={t("copyFailed")}
                  />
                </div>
              </div>
              <p className="text-sm font-bold text-primary">
                {t("amountDue")}: {formatTotal(quantity)}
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
                <p role="alert" className="mt-1.5 text-sm font-semibold text-red-800">
                  {t("codeError")}
                </p>
              )}
              {manualStatus === "sent" && (
                <p role="status" className="mt-3 rounded-2xl bg-bg-alt px-4 py-3 font-semibold text-primary">
                  {t("codeSuccess")}
                </p>
              )}
              {manualStatus === "error" && (
                <p role="alert" className="mt-3 rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-900">
                  {t("genericError")}
                </p>
              )}
              <button
                type="submit"
                className="btn-primary mt-4 w-full"
                disabled={manualStatus === "sending"}
              >
                {manualStatus === "sending"
                  ? `${tc("sending")}...`
                  : t("submitCode")}
              </button>
            </form>
          </div>
        </div>

        <p className="border-t border-line px-5 py-4 text-sm text-ink-soft sm:px-8">
          {t("disclaimer")}
        </p>
      </div>
    </Reveal>
  );
}
