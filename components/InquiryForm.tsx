"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRecaptcha } from "@/components/hooks/useRecaptcha";
import { RecaptchaV2 } from "@/components/RecaptchaV2";

type Status = "idle" | "sending" | "sent" | "error";

export function InquiryForm() {
  const t = useTranslations("inquiry");
  const { getToken } = useRecaptcha();
  const [needsV2, setNeedsV2] = useState(false);
  const [v2Token, setV2Token] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    type: "single",
    message: "",
  });

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("sending");
    try {
      const recaptchaToken = await getToken("inquiry");
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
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
        setStatus("idle");
        return;
      }
      if (res.ok && data.ok) {
        setStatus("sent");
        setForm({ name: "", phone: "", type: "single", message: "" });
        setNeedsV2(false);
        setV2Token("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="inquiry-name">
            {t("nameLabel")}
          </label>
          <input
            id="inquiry-name"
            type="text"
            autoComplete="name"
            required
            className="field-input"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="inquiry-phone">
            {t("phoneFieldLabel")}
          </label>
          <input
            id="inquiry-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            className="field-input"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
          />
        </div>
      </div>

      <div className="mt-4">
        <label className="field-label" htmlFor="inquiry-type">
          {t("typeLabel")}
        </label>
        <select
          id="inquiry-type"
          className="field-input"
          value={form.type}
          onChange={(e) => update("type", e.target.value)}
        >
          <option value="single">{t("typeSingle")}</option>
          <option value="bulk">{t("typeBulk")}</option>
          <option value="speaking">{t("typeSpeaking")}</option>
          <option value="general">{t("typeGeneral")}</option>
        </select>
      </div>

      <div className="mt-4">
        <label className="field-label" htmlFor="inquiry-message">
          {t("messageLabel")}
        </label>
        <textarea
          id="inquiry-message"
          required
          rows={5}
          className="field-input"
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          aria-describedby="inquiry-message-help"
        />
        <p id="inquiry-message-help" className="mt-1.5 text-sm text-ink-soft">
          {t("messageHelp")}
        </p>
      </div>

      {needsV2 && (
        <div className="mt-4 rounded-2xl border border-line bg-bg p-4">
          <p role="alert" className="mb-3 text-sm font-semibold text-red-800">
            {t("recaptchaFailed")}
          </p>
          <RecaptchaV2 onToken={setV2Token} />
        </div>
      )}

      {status === "sent" && (
        <p
          role="status"
          className="mt-4 rounded-2xl bg-bg-alt px-4 py-3 font-semibold text-primary"
        >
          {t("success")}
        </p>
      )}
      {status === "error" && (
        <p
          role="alert"
          className="mt-4 rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-900"
        >
          {t("error")}
        </p>
      )}

      <button
        type="submit"
        className="btn-send mt-5 w-full min-w-44 sm:w-auto"
        disabled={status === "sending"}
      >
        {status === "sending" ? t("sending") : t("submit")}
      </button>
    </form>
  );
}
