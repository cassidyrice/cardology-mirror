// Card Blueprint Daily: the one product sold on cardblueprints.com (Cass, 2026-11).
// A subscription web app, hosted separately from this site. Every paid CTA on the
// site points at the home-page section (#readings anchor kept for old links and
// redirects) or straight at the app.

/** Where the app lives. Change this one line if the app moves. */
export const DAILY_APP_URL = "https://app.cardblueprints.com";
export const DAILY_APP_NAME = "Card Blueprint Daily";
export const DAILY_APP_PRICE = "$20/month";
export const DAILY_APP_DAILY_QUESTIONS = 40;
/** Home-page section for the app. `/#readings` is kept so every older link still lands on it. */
export const DAILY_APP_HREF = "/#readings";
export const DAILY_APP_SHORT = `Up to ${DAILY_APP_DAILY_QUESTIONS} questions a day, answered from the cards you hold that day`;
export const DAILY_APP_LINE = `${DAILY_APP_NAME} (${DAILY_APP_PRICE}): ask up to ${DAILY_APP_DAILY_QUESTIONS} questions a day and get answers from the cards you hold that day.`;
