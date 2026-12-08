"use client";

import React, { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: "light" | "dark" | "auto";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

interface TurnstileWidgetProps {
  onVerify: (token: string) => void;
  onExpire?: () => void;
  resetTrigger: number;
}

const SCRIPT_ID = "cf-turnstile-script";
const TEST_SITE_KEY = "1x00000000000000000000AA";

export function TurnstileWidget({
  onVerify,
  onExpire,
  resetTrigger,
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onVerifyRef = useRef(onVerify);
  const onExpireRef = useRef(onExpire);
  const [loadError, setLoadError] = useState(false);

  onVerifyRef.current = onVerify;
  onExpireRef.current = onExpire;

  const siteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || TEST_SITE_KEY;

  useEffect(() => {
    let cancelled = false;

    const mountWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      if (widgetIdRef.current) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }

      containerRef.current.innerHTML = "";
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: "light",
        callback: (token: string) => {
          onVerifyRef.current(token);
        },
        "expired-callback": () => {
          onVerifyRef.current("");
          onExpireRef.current?.();
        },
        "error-callback": () => {
          onVerifyRef.current("");
        },
      });
    };

    if (window.turnstile) {
      mountWidget();
    } else {
      let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement("script");
        script.id = SCRIPT_ID;
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.onerror = () => setLoadError(true);
        document.head.appendChild(script);
      }

      const handleLoad = () => mountWidget();
      script.addEventListener("load", handleLoad);

      const pollTimer = window.setInterval(() => {
        if (window.turnstile) {
          window.clearInterval(pollTimer);
          mountWidget();
        }
      }, 250);

      return () => {
        cancelled = true;
        script?.removeEventListener("load", handleLoad);
        window.clearInterval(pollTimer);
      };
    }

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey]);

  // Reset Turnstile ketika form dikirim ulang atau dihapus
  useEffect(() => {
    if (resetTrigger > 0 && widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        // ignore
      }
    }
  }, [resetTrigger]);

  return (
    <div className="space-y-1.5">
      <div
        ref={containerRef}
        className="min-h-[65px] flex items-center"
        aria-label="Verifikasi keamanan Cloudflare Turnstile"
      />
      {loadError && (
        <p className="text-xs text-amber-700">
          Widget Cloudflare Turnstile gagal dimuat. Pastikan koneksi internet
          atau ad-blocker tidak memblokir challenges.cloudflare.com.
        </p>
      )}
    </div>
  );
}
