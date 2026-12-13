import {
  DAILY_APP_DAILY_QUESTIONS,
  DAILY_APP_NAME,
  DAILY_APP_PRICE,
  dailyAppUtmUrl,
} from "@/lib/daily-app";

/**
 * The paid next step on every page: Card Blueprint Daily, the subscription app.
 * A plain link out to the app. No inline checkout, no drawer.
 */
export function DailyAppCta({
  placement,
  withPartner = false,
  className = "",
  utmCampaign = "tool_page",
  utmContent = "inline",
}: {
  placement: string;
  withPartner?: boolean;
  className?: string;
  utmCampaign?: string;
  utmContent?: string;
}) {
  return (
    <aside className={`blueprint-next-step daily-app-cta ${className}`} data-testid="daily-app-cta" aria-label={DAILY_APP_NAME}>
      <p className="qr-eyebrow">
        {DAILY_APP_NAME} · {DAILY_APP_PRICE}
      </p>
      <h2>{withPartner ? "Ask about the two of you. Any day." : "Ask your cards anything. Every day."}</h2>
      <p>
        {withPartner
          ? "Add their birthday once. The app reads both spreads, flags the days your cards collide, and answers what you actually want to know about them."
          : "The app knows today's card, your week, your 52-day period and your year. Ask a real question. Get a plain answer from your exact spread."}{" "}
        Up to {DAILY_APP_DAILY_QUESTIONS} questions a day. Cancel anytime.
      </p>
      <a
        href={dailyAppUtmUrl(utmCampaign, utmContent)}
        data-daily-app-link
        data-placement={placement}
        className="accent-button large-button"
      >
        Open {DAILY_APP_NAME} · {DAILY_APP_PRICE}
      </a>
    </aside>
  );
}
