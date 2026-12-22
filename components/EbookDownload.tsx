"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { EBOOK_PRICE_KES, formatPrice } from "@/lib/site";
import { isValidMpesaCode } from "@/lib/validation";

type Method = "checkout" | "code";
type Status = "idle" | "sending" | "ready" | "pending" | "notConfigured" | "error";

interface EbookDownloadProps {
  slug: string;
}

export function EbookDownload({ slug }: EbookDownloadProps) {
  const t = useTranslations("ebook");
  const tb = useTranslations("books");
  const [method, setMethod] = useState<Method>("checkout");
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [errorText, setErrorText] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = value.trim();
    if (method === "checkout" && trimmed.length < 6) {
      setStatus("error");
      setErrorText(t("error"));
      return;
    }
    if (method === "code" && !isValidMpesaCode(trimmed)) {
      setStatus("error");
      setErrorText(t("error"));
      return;
    }

    setStatus("sending");
    setErrorText("");
    try {
      const res = await fetch(`/api/books/${slug}/ebook-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          method === "checkout"
            ? { checkoutRequestId: trimmed }
            : { confirmationCode: trimmed.toUpperCase() },
        ),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        pending?: boolean;
        code?: string;
        downloadUrl?: string;
      };
      if (res.ok && data.ok && data.downloadUrl) {
        setDownloadUrl(data.downloadUrl);
        setStatus("ready");
        return;
      }
      if (data.code === "DOWNLOAD_NOT_CONFIGURED") {
        setStatus("notConfigured");
        return;
      }
      if (data.pending || res.status === 202) {
        setStatus("pending");
        return;
      }
      setStatus("error");
      setErrorText(t("error"));
    } catch {
      setStatus("error");
      setErrorText(t("error"));
    }
  }

  const inputId = method === "checkout" ? "ebook-checkout-id" : "ebook-code";

  return (
    <div className="mx-auto max-w-2xl border border-line bg-white px-5 py-8 text-center shadow-sm sm:px-8">
      <span className="icon-box" aria-hidden="true">
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <path d="m7 10 5 5 5-5" />
          <path d="M12 15V3" />
        </svg>
      </span>
      <h3 className="font-serif text-2xl font-bold text-primary">{t("title")}</h3>
      <p className="mx-auto mt-3 max-w-xl leading-relaxed text-ink-soft">{t("intro")}</p>
      <p className="mt-3 font-serif text-2xl font-bold text-primary">
        {tb("softcopyPrice", { price: formatPrice(EBOOK_PRICE_KES) })}
      </p>

      <form onSubmit={submit} className="mx-auto mt-7 max-w-md text-left" noValidate>
        <fieldset>
          <legend className="field-label">{t("chooseMethod")}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-primary">
              <input
                type="radio"
                name="ebook-method"
                checked={method === "checkout"}
                onChange={() => {
                  setMethod("checkout");
                  setStatus("idle");
                }}
                className="h-4 w-4 accent-[#ff871c]"
              />
              {t("methodCheckout")}
            </label>
            <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-primary">
              <input
                type="radio"
                name="ebook-method"
                checked={method === "code"}
                onChange={() => {
                  setMethod("code");
                  setStatus("idle");
                }}
                className="h-4 w-4 accent-[#ff871c]"
              />
              {t("methodCode")}
            </label>
          </div>
        </fieldset>

        <div className="mt-5">
          <label className="field-label" htmlFor={inputId}>
            {method === "checkout" ? t("checkoutLabel") : t("codeLabel")}
          </label>
          <input
            id={inputId}
            type="text"
            autoComplete="off"
            className="field-input"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (status === "error") setStatus("idle");
            }}
            aria-describedby={`${inputId}-help`}
          />
          <p id={`${inputId}-help`} className="mt-1.5 text-sm text-ink-soft">
            {method === "checkout" ? t("checkoutHelp") : t("codeHelp")}
          </p>
        </div>

        {status === "error" && (
          <p role="alert" className="mt-4 border border-[#ebccd1] bg-[#f2dede] px-4 py-3 font-semibold text-[#b94a48]">
            {errorText}
          </p>
        )}
        {status === "pending" && (
          <p role="status" className="mt-4 bg-bg-alt px-4 py-3 font-semibold text-primary">
            {t("pending")}
          </p>
        )}
        {status === "notConfigured" && (
          <p role="status" className="mt-4 bg-bg-alt px-4 py-3 font-semibold text-primary">
            {t("notConfigured")}
          </p>
        )}
        {status === "ready" && (
          <div role="status" className="mt-4 border border-[#d6e9c6] bg-[#dff0d8] px-4 py-3 text-[#468847]">
            <p className="font-semibold">{t("readyText")}</p>
            <p className="mt-1 text-sm">{t("expiresNote")}</p>
          </div>
        )}

        {status === "ready" ? (
          <a href={downloadUrl} className="btn-send mt-6 w-full min-w-44 sm:w-auto">
            {t("downloadButton")}
          </a>
        ) : (
          <button type="submit" className="btn-send mt-6 w-full min-w-44 sm:w-auto" disabled={status === "sending"}>
            {status === "sending" ? t("sending") : t("getButton")}
          </button>
        )}
      </form>
    </div>
  );
}
