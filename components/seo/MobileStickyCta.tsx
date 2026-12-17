"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const DISMISS_KEY = "cb_sticky_2027_dismissed";

export function MobileStickyCta({ utmCampaign = "seo_page" }: { utmCampaign?: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      // Ignore storage restrictions.
    }
    const onScroll = () => {
      if (window.scrollY > 280) setVisible(true);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-line bg-white/95 px-4 py-2.5 shadow-[0_-4px_16px_rgba(14,14,16,0.08)] backdrop-blur md:hidden"
      role="region"
      aria-label="Free 2027 Birth Card quick action"
    >
      <div className="mx-auto flex max-w-lg items-center justify-between gap-2.5">
        <Link
          href={`/birth-card-calculator?utm_source=cardblueprints&utm_medium=sticky_mobile&utm_campaign=${encodeURIComponent(utmCampaign)}`}
          className="ink-button small-button flex-1 text-center text-sm"
        >
          Find your 2027 Card → Free
        </Link>
        <button
          type="button"
          aria-label="Dismiss bar"
          onClick={() => {
            setVisible(false);
            try {
              sessionStorage.setItem(DISMISS_KEY, "1");
            } catch {
              // Ignore storage restrictions.
            }
          }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-brand-line bg-white text-base text-brand-ink-soft"
        >
          ×
        </button>
      </div>
    </div>
  );
}
