import { DAILY_APP_NAME, DAILY_APP_PRICE, dailyAppUtmUrl } from "@/lib/daily-app";

/**
 * Site-wide Card Blueprint Daily app hero rendered at the top of every SeoShell page.
 * Plain white + black ink + signature red (#B30D29). Uses <p> (never <h1>) so each
 * route keeps strictly one SEO <h1>.
 */
export function AppHeroBanner({ utmCampaign = "tool_page" }: { utmCampaign?: string }) {
  const ctaHref = dailyAppUtmUrl(utmCampaign, "page_app_hero");
  const previewHref = dailyAppUtmUrl(utmCampaign, "page_app_hero_preview");

  return (
    <section className="site-app-hero" aria-label={DAILY_APP_NAME}>
      <div className="site-app-hero-inner">
        <div className="site-app-hero-copy">
          <p className="site-app-hero-kicker">
            {DAILY_APP_NAME} · {DAILY_APP_PRICE}
          </p>
          <p className="site-app-hero-title">
            Your birth card, 90-spread math, and daily AI companion.
          </p>
          <p className="site-app-hero-desc">
            Free Reading Workbench, Lifetime Karma shadow work, and 52-card reference. Daily AI coaching is{" "}
            {DAILY_APP_PRICE}, cancel anytime.
          </p>
          <div className="site-app-hero-actions">
            <a
              href={ctaHref}
              data-daily-app-link
              data-placement="site-app-hero"
              className="site-app-hero-btn"
            >
              Open {DAILY_APP_NAME} ↗
            </a>
            <span className="site-app-hero-note">Free account · Instant access</span>
          </div>
        </div>

        <a
          href={previewHref}
          data-daily-app-link
          data-placement="site-app-hero-preview"
          className="site-app-hero-frame"
          aria-label={`Preview ${DAILY_APP_NAME} dashboard`}
        >
          <img
            src="/images/app-dashboard.png"
            alt="Card Blueprint Daily web app showing Lifetime Karma Shadow Work, 90-Spread Matrix, and 52-Card Reference"
            className="site-app-hero-img"
            loading="eager"
            decoding="async"
          />
        </a>
      </div>
    </section>
  );
}
