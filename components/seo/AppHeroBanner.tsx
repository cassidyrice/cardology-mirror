import { DAILY_APP_NAME, DAILY_APP_PRICE, dailyAppUtmUrl } from "@/lib/daily-app";

/** Secondary app invitation after the visitor has seen the requested page. */
export function AppHeroBanner({ utmCampaign = "tool_page" }: { utmCampaign?: string }) {
  const ctaHref = dailyAppUtmUrl(utmCampaign, "page_app_hero");
  return (
    <section className="cb-app-invite" aria-label={DAILY_APP_NAME}>
      <h2>Take your cards with you</h2>
      <p>Open {DAILY_APP_NAME} for your cards, birthday comparisons and two free text questions total.
        Membership is {DAILY_APP_PRICE} for My Life Book in the Blueprint tab, the full Year, compatibility readings, journaling and daily Coach access.</p>
      <a href={ctaHref} data-daily-app-link data-placement="site-app-hero" className="bp-button">Open the app</a>
    </section>
  );
}
