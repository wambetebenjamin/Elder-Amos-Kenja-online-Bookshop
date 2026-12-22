"use client";

import { useCallback, useEffect } from "react";
import { RECAPTCHA_SITE_KEY, RECAPTCHA_V2_SITE_KEY } from "@/lib/site";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      execute: (
        siteKey: string,
        options: { action: string },
      ) => Promise<string>;
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
        },
      ) => number;
    };
  }
}

let scriptPromise: Promise<boolean> | null = null;

function loadRecaptchaScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.grecaptcha) return Promise.resolve(true);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

export function useRecaptcha() {
  useEffect(() => {
    if (RECAPTCHA_SITE_KEY || RECAPTCHA_V2_SITE_KEY) {
      void loadRecaptchaScript();
    }
  }, []);

  const getToken = useCallback(async (action: string): Promise<string> => {
    if (!RECAPTCHA_SITE_KEY) return "";
    const ok = await loadRecaptchaScript();
    if (!ok || !window.grecaptcha) return "";
    try {
      return await window.grecaptcha.execute(RECAPTCHA_SITE_KEY, { action });
    } catch {
      return "";
    }
  }, []);

  return { getToken };
}
