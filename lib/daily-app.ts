// Card Blueprint Daily: the one product sold on cardblueprints.com (Cass, 2026-11).
// A subscription web app, hosted separately from this site. Every paid CTA on the
// site points at the home-page section (#readings anchor kept for old links and
// redirects) or straight at the app.

/** Where the app lives. Change this one line if the app moves. */
export const DAILY_APP_URL =
  process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_CB_LOCAL_REVIEW === "1"
    ? "http://127.0.0.1:48754"
    : "https://app.cardblueprints.com";
export const DAILY_APP_NAME = "Card Blueprint Daily";
export const DAILY_APP_PRICE = "$7/month";
export const DAILY_APP_DAILY_QUESTIONS = 40;
/** Home-page section for the app. `/#readings` is kept so every older link still lands on it. */
export const DAILY_APP_HREF = "/#readings";
export const DAILY_APP_SHORT = `Up to ${DAILY_APP_DAILY_QUESTIONS} questions a day, answered from the cards you hold that day`;
export const DAILY_APP_LINE = `${DAILY_APP_NAME} (${DAILY_APP_PRICE}): ask up to ${DAILY_APP_DAILY_QUESTIONS} questions a day and get answers from the cards you hold that day.`;

/**
 * Single helper for tagged links to https://app.cardblueprints.com/.
 * Never include birthdays, emails, or card names in UTM values.
 */
export function dailyAppUtmUrl(utmCampaign: string, utmContent: string): string {
  const params = new URLSearchParams({
    utm_source: "cardblueprints",
    utm_medium: "site",
    utm_campaign: utmCampaign,
    utm_content: utmContent,
  });
  return `${DAILY_APP_URL}/?${params.toString()}`;
}

/**
 * Maps a site pathname to its UTM campaign group per utm-scheme.md:
 * card_page (/birth-card/*), birthday_page (/born-on/*), pair_page (/compatibility/*),
 * blog_page (/blog/*), home (/), calculator_page (/birth-card-calculator),
 * compat_calculator (/birth-card-compatibility-calculator), tool_page (everything else).
 */
export function pageGroupCampaignFromPath(pathname: string | null | undefined): string {
  const p = (pathname || "").trim();
  if (!p || p === "/") return "home";
  if (p === "/birth-card-calculator" || p.startsWith("/birth-card-calculator/")) {
    return "calculator_page";
  }
  if (
    p === "/birth-card-compatibility-calculator" ||
    p.startsWith("/birth-card-compatibility-calculator/")
  ) {
    return "compat_calculator";
  }
  if (p === "/birth-card" || p.startsWith("/birth-card/")) return "card_page";
  if (p === "/2027-forecast" || p.startsWith("/2027-forecast/")) return "forecast_2027";
  if (p === "/born-on" || p.startsWith("/born-on/")) return "birthday_page";
  if (p === "/compatibility" || p.startsWith("/compatibility/")) return "pair_page";
  if (p === "/blog" || p.startsWith("/blog/")) return "blog_page";
  return "tool_page";
}
