"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { LOCALE_VOICE_LANG, type Locale } from "@/i18n/routing";

interface VoiceTourProps {
  locale: Locale;
}

export function VoiceTour({ locale }: VoiceTourProps) {
  const t = useTranslations("voice");
  const tc = useTranslations("common");
  const [playing, setPlaying] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const stop = useCallback(() => {
    clearTimers();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
  }, [clearTimers]);

  useEffect(() => {
    return () => {
      clearTimers();
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [clearTimers]);

  const play = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    stop();
    const lang = LOCALE_VOICE_LANG[locale] ?? "en-KE";
    const base = lang.split("-")[0];
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(base));

    const lines = [t("line1"), t("line2"), t("line3"), t("line4")];
    setPlaying(true);

    lines.forEach((text, index) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.95;
      utterance.pitch = 1.1;
      if (voice) utterance.voice = voice;
      if (index === lines.length - 1) {
        utterance.addEventListener("end", () => setPlaying(false));
        utterance.addEventListener("error", () => setPlaying(false));
      }
      const delay = index === 0 ? 0 : index * 9000;
      if (delay === 0) {
        window.speechSynthesis.speak(utterance);
      } else {
        const id = window.setTimeout(
          () => window.speechSynthesis.speak(utterance),
          delay,
        );
        timersRef.current.push(id);
      }
    });
  }, [locale, stop, t]);

  return (
    <button
      type="button"
      onClick={playing ? stop : play}
      aria-pressed={playing}
      aria-label={playing ? t("stopLabel") : tc("voiceAria")}
      title={playing ? t("playing") : t("buttonLabel")}
      className={`fixed bottom-4 left-4 z-[9998] inline-flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-colors ${
        playing
          ? "bg-accent text-primary"
          : "bg-primary text-white hover:bg-primary-deep"
      }`}
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      {playing ? (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
      ) : (
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" stroke="none" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9.4 9.4 0 0 1 0 13" />
        </svg>
      )}
      <span className="sr-only">
        {playing ? t("stopLabel") : t("buttonLabel")}
      </span>
    </button>
  );
}
