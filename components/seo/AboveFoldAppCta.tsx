import Link from "next/link";

import { DAILY_APP_URL } from "@/lib/daily-app";

/**
 * Compact above-the-fold CTA strip for SEO landing pages (G2.1.3).
 * Keeps the H1 and main reading visible above the fold at 390px and 1440px
 * while giving arriving Google visitors a direct UTM path to the app and calculator.
 */
export function AboveFoldAppCta({ utmCampaign = "seo_page" }: { utmCampaign?: string }) {
  const safeCampaign = (utmCampaign || "seo_page").replace(/[^a-z0-9_-]/gi, "_");
  const appHref = `${DAILY_APP_URL}/?utm_source=seo&utm_medium=above_fold&utm_campaign=${encodeURIComponent(safeCampaign)}`;
  const calcHref = `/birth-card-calculator?utm_source=seo&utm_medium=above_fold&utm_campaign=${encodeURIComponent(safeCampaign)}`;

  return (
    <aside
      aria-label="Live 2027 birth card spread"
      data-above-fold-cta="true"
      className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-brand-line bg-white px-4 py-3 shadow-[0_1px_2px_rgba(14,14,16,0.04)]"
    >
      <div className="min-w-0 flex-1">
        <p className="m-0 text-sm font-semibold leading-snug text-brand-ink">
          Check your live 52-day chapter &amp; 2027 forecast
        </p>
        <p className="m-0 mt-0.5 text-xs leading-snug text-brand-ink-soft">
          Free birthday lookup · no credit card required
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={appHref}
          data-daily-app-link
          data-placement="above-fold-seo"
          className="inline-flex max-w-full items-center justify-center rounded-md bg-[#B30D29] px-3.5 py-2 text-xs font-semibold text-white no-underline transition-opacity hover:opacity-90"
        >
          Open live app →
        </a>
        <Link
          href={calcHref}
          className="inline-flex items-center justify-center rounded-md border border-brand-line bg-white px-3 py-2 text-xs font-semibold text-brand-ink no-underline transition-colors hover:bg-neutral-50"
        >
          Free calculator
        </Link>
      </div>
    </aside>
  );
}
