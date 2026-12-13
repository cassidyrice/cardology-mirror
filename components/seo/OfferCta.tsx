import Link from "next/link";

import {
  DAILY_APP_DAILY_QUESTIONS,
  DAILY_APP_NAME,
  DAILY_APP_PRICE,
  dailyAppUtmUrl,
} from "@/lib/daily-app";

/** Shared Card Blueprint Daily invitation. A plain link out to the app. */
export function OfferCta({
  className = "",
  utmCampaign = "tool_page",
  utmContent = "offer_cta",
}: {
  className?: string;
  utmCampaign?: string;
  utmContent?: string;
}) {
  return (
    <aside className={`blueprint-next-step ${className}`}>
      <p className="qr-eyebrow">
        {DAILY_APP_NAME} · {DAILY_APP_PRICE}
      </p>
      <h2>Ask the questions you actually came here with.</h2>
      <p>
        The app knows today&rsquo;s card, your week, your 52-day period and your year. Ask a real question. Get a plain
        answer from your exact spread. Up to {DAILY_APP_DAILY_QUESTIONS} questions a day. Cancel anytime.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <a
          href={dailyAppUtmUrl(utmCampaign, utmContent)}
          data-daily-app-link
          data-placement="offer-cta-primary"
          className="ink-button large-button"
        >
          Open {DAILY_APP_NAME} · {DAILY_APP_PRICE}
        </a>
        <Link href="/birth-card-calculator" className="editorial-link">
          Find your card free
        </Link>
      </div>
    </aside>
  );
}
