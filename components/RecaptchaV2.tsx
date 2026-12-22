"use client";

import { useEffect, useRef } from "react";
import { RECAPTCHA_V2_SITE_KEY } from "@/lib/site";


interface RecaptchaV2Props {
  onToken: (token: string) => void;
}

export function RecaptchaV2({ onToken }: RecaptchaV2Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const renderedRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || renderedRef.current || !RECAPTCHA_V2_SITE_KEY) return;
    let cancelled = false;

    const render = () => {
      if (cancelled || renderedRef.current || !window.grecaptcha) return;
      renderedRef.current = true;
      window.grecaptcha.render(container, {
        sitekey: RECAPTCHA_V2_SITE_KEY,
        callback: onToken,
      });
    };

    if (window.grecaptcha) {
      window.grecaptcha.ready(render);
    } else {
      const script = document.createElement("script");
      script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = () => window.grecaptcha?.ready(render);
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
    };
  }, [onToken]);

  return <div ref={containerRef} />;
}
